package com.clinic.queue.service;

import com.clinic.queue.dto.*;
import com.clinic.queue.entity.DailyQueueCounter;
import com.clinic.queue.entity.QueueEntry;
import com.clinic.queue.entity.QueueStatus;
import com.clinic.queue.entity.Role;
import com.clinic.queue.entity.User;
import com.clinic.queue.exception.QueueConflictException;
import com.clinic.queue.exception.ResourceNotFoundException;
import com.clinic.queue.repository.DailyQueueCounterRepository;
import com.clinic.queue.repository.QueueEntryRepository;
import com.clinic.queue.repository.UserRepository;
import com.clinic.queue.security.ClinicUserDetails;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;

@Service
public class QueueService {

    private static final String PUBLIC_DISPLAY_TOPIC = "/topic/public-display";

    private final QueueEntryRepository queueEntryRepository;
    private final DailyQueueCounterRepository counterRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final ZoneId clinicZoneId;

    public QueueService(
        QueueEntryRepository queueEntryRepository,
        DailyQueueCounterRepository counterRepository,
        UserRepository userRepository,
        SimpMessagingTemplate messagingTemplate,
        @Value("${clinic.timezone:Asia/Kolkata}") String clinicTimezone
    ) {
        this.queueEntryRepository = queueEntryRepository;
        this.counterRepository = counterRepository;
        this.userRepository = userRepository;
        this.messagingTemplate = messagingTemplate;
        this.clinicZoneId = ZoneId.of(clinicTimezone);
    }

    public LocalDate currentClinicDate() {
        return LocalDate.now(clinicZoneId);
    }

    @Transactional(readOnly = true)
    public List<DoctorSummaryDto> listActiveDoctors() {
        return userRepository.findByRoleAndActiveTrueOrderByIdAsc(Role.DOCTOR)
            .stream()
            .map(d -> new DoctorSummaryDto(d.getId(), d.getFullName(), d.getSpecialty(), d.getRoomNumber()))
            .toList();
    }

    /**
     * Registers a patient from a Front Desk terminal and issues the next
     * clinic-wide sequential daily queue number (e.g., 001, 002, 003).
     *
     * Concurrency guarantee:
     * 1. INSERT ... ON CONFLICT DO NOTHING ensures today's counter row exists.
     * 2. SELECT ... FOR UPDATE acquires an exclusive PostgreSQL row lock on today's counter.
     * 3. Unique constraint uk_queue_date_number enforces uniqueness at the DB schema level.
     */
    @Transactional
    public QueueEntryDto registerPatient(RegisterPatientRequest request, ClinicUserDetails deskUser) {
        User doctor = userRepository.findByIdAndRoleAndActiveTrue(request.doctorId(), Role.DOCTOR)
            .orElseThrow(() -> new ResourceNotFoundException("Selected doctor was not found or is inactive."));

        User registeredBy = userRepository.findById(deskUser.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Authenticated desk account not found."));

        LocalDate today = currentClinicDate();
        counterRepository.initCounterIfAbsent(today);
        DailyQueueCounter counter = counterRepository.findByQueueDateForUpdate(today)
            .orElseThrow(() -> new IllegalStateException("Failed to lock daily queue counter for " + today));

        int nextNumber = counter.getLastNumber() + 1;
        counter.setLastNumber(nextNumber);
        counterRepository.save(counter);

        QueueEntry entry = new QueueEntry();
        entry.setQueueDate(today);
        entry.setQueueNumber(nextNumber);
        entry.setQueueCode(String.format("%03d", nextNumber));
        entry.setPatientName(request.patientName().trim());
        entry.setPatientAge(request.patientAge());
        entry.setPatientMobile(request.patientMobile().trim());
        entry.setDoctor(doctor);
        entry.setRegisteredBy(registeredBy);
        entry.setStatus(QueueStatus.WAITING);
        entry.setRegisteredAt(Instant.now());

        QueueEntry saved = queueEntryRepository.saveAndFlush(entry);
        schedulePublicDisplayBroadcast();
        return QueueEntryDto.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<QueueEntryDto> getTodayQueueForDesk() {
        return queueEntryRepository.findByQueueDateOrderByQueueNumberAsc(currentClinicDate())
            .stream()
            .map(QueueEntryDto::fromEntity)
            .toList();
    }

    @Transactional(readOnly = true)
    public DoctorDashboardResponse getDoctorDashboard(ClinicUserDetails doctorUser) {
        LocalDate today = currentClinicDate();
        Long doctorId = doctorUser.getId();

        DoctorSummaryDto doctorDto = new DoctorSummaryDto(
            doctorUser.getId(),
            doctorUser.getFullName(),
            doctorUser.getSpecialty(),
            doctorUser.getRoomNumber()
        );

        QueueEntryDto current = queueEntryRepository
            .findFirstByQueueDateAndDoctorIdAndStatusOrderByQueueNumberAsc(today, doctorId, QueueStatus.IN_CONSULTATION)
            .map(QueueEntryDto::fromEntity)
            .orElse(null);

        List<QueueEntryDto> waiting = queueEntryRepository
            .findByQueueDateAndDoctorIdAndStatusOrderByQueueNumberAsc(today, doctorId, QueueStatus.WAITING)
            .stream()
            .map(QueueEntryDto::fromEntity)
            .toList();

        long completedCount = queueEntryRepository
            .countByQueueDateAndDoctorIdAndStatus(today, doctorId, QueueStatus.DONE);

        return new DoctorDashboardResponse(doctorDto, current, waiting, completedCount);
    }

    /**
     * Calls the next WAITING patient in this doctor's own queue.
     * Doctor identity is strictly derived from the authenticated JWT principal.
     */
    @Transactional
    public QueueEntryDto callNextPatient(ClinicUserDetails doctorUser) {
        LocalDate today = currentClinicDate();
        Long doctorId = doctorUser.getId();

        if (queueEntryRepository.existsByQueueDateAndDoctorIdAndStatus(today, doctorId, QueueStatus.IN_CONSULTATION)) {
            throw new QueueConflictException("Please mark your current patient as Done before calling the next patient.");
        }

        List<QueueEntry> nextCandidates = queueEntryRepository.findWaitingForUpdate(
            today, doctorId, QueueStatus.WAITING, PageRequest.of(0, 1)
        );
        if (nextCandidates.isEmpty()) {
            throw new QueueConflictException("No waiting patients in your queue.");
        }

        QueueEntry next = nextCandidates.getFirst();
        next.setStatus(QueueStatus.IN_CONSULTATION);
        next.setCalledAt(Instant.now());

        QueueEntry saved = queueEntryRepository.saveAndFlush(next);
        schedulePublicDisplayBroadcast();
        return QueueEntryDto.fromEntity(saved);
    }

    /**
     * Marks a patient currently IN_CONSULTATION as DONE.
     * Enforces strict doctor ownership: Doctor A cannot modify Doctor B's patient.
     */
    @Transactional
    public QueueEntryDto markPatientDone(Long entryId, ClinicUserDetails doctorUser) {
        QueueEntry entry = queueEntryRepository.findWithUsersById(entryId)
            .orElseThrow(() -> new ResourceNotFoundException("Queue entry not found."));

        if (!entry.getDoctor().getId().equals(doctorUser.getId())) {
            throw new AccessDeniedException("You are not authorized to modify another doctor's patient.");
        }

        if (entry.getStatus() != QueueStatus.IN_CONSULTATION) {
            throw new QueueConflictException("Only a patient currently in consultation can be marked as Done.");
        }

        entry.setStatus(QueueStatus.DONE);
        entry.setCompletedAt(Instant.now());

        QueueEntry saved = queueEntryRepository.saveAndFlush(entry);
        schedulePublicDisplayBroadcast();
        return QueueEntryDto.fromEntity(saved);
    }

    /**
     * Returns today's patient log with exact step timestamps.
     * Front Desk sees all clinic patients; Doctors see only their own patients.
     */
    @Transactional(readOnly = true)
    public List<QueueEntryDto> getTodayReport(ClinicUserDetails user) {
        LocalDate today = currentClinicDate();
        List<QueueEntry> entries = (user.getRole() == Role.FRONT_DESK)
            ? queueEntryRepository.findByQueueDateOrderByQueueNumberAsc(today)
            : queueEntryRepository.findByQueueDateAndDoctorIdOrderByQueueNumberAsc(today, user.getId());

        return entries.stream().map(QueueEntryDto::fromEntity).toList();
    }

    /**
     * Builds the strictly privacy-safe public display payload.
     * Queries ONLY queueCode strings — patient names and mobile numbers are never loaded or serialized.
     */
    @Transactional(readOnly = true)
    public PublicDisplayResponse getPublicDisplay() {
        LocalDate today = currentClinicDate();
        List<User> doctors = userRepository.findByRoleAndActiveTrueOrderByIdAsc(Role.DOCTOR);

        List<DoctorPublicQueueDto> doctorBoards = doctors.stream().map(doctor -> {
            List<String> servingCodes = queueEntryRepository.findQueueCodesOnly(
                today, doctor.getId(), QueueStatus.IN_CONSULTATION, PageRequest.of(0, 1)
            );
            String currentlyServing = servingCodes.isEmpty() ? null : servingCodes.getFirst();

            List<String> nextUp = queueEntryRepository.findQueueCodesOnly(
                today, doctor.getId(), QueueStatus.WAITING, PageRequest.of(0, 3)
            );

            return new DoctorPublicQueueDto(
                doctor.getId(),
                doctor.getFullName(),
                doctor.getSpecialty(),
                doctor.getRoomNumber(),
                currentlyServing,
                nextUp
            );
        }).toList();

        return new PublicDisplayResponse(today, Instant.now(), doctorBoards);
    }

    private void schedulePublicDisplayBroadcast() {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    messagingTemplate.convertAndSend(PUBLIC_DISPLAY_TOPIC, getPublicDisplay());
                }
            });
        } else {
            messagingTemplate.convertAndSend(PUBLIC_DISPLAY_TOPIC, getPublicDisplay());
        }
    }
}
