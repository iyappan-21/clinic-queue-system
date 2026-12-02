package com.clinic.queue;

import com.clinic.queue.dto.DoctorPublicQueueDto;
import com.clinic.queue.dto.PublicDisplayResponse;
import com.clinic.queue.entity.QueueEntry;
import com.clinic.queue.entity.QueueStatus;
import com.clinic.queue.entity.Role;
import com.clinic.queue.entity.User;
import com.clinic.queue.repository.DailyQueueCounterRepository;
import com.clinic.queue.repository.QueueEntryRepository;
import com.clinic.queue.repository.UserRepository;
import com.clinic.queue.security.ClinicUserDetails;
import com.clinic.queue.service.QueueService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.access.AccessDeniedException;

import java.lang.reflect.RecordComponent;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class QueueServiceSecurityAndPrivacyTest {

    @Mock
    private QueueEntryRepository queueEntryRepository;
    @Mock
    private DailyQueueCounterRepository counterRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private SimpMessagingTemplate messagingTemplate;

    private QueueService queueService;

    @BeforeEach
    void setUp() {
        queueService = new QueueService(
            queueEntryRepository,
            counterRepository,
            userRepository,
            messagingTemplate,
            "Asia/Kolkata"
        );
    }

    @Test
    void doctorCannotCompleteAnotherDoctorsPatient() {
        User doctorA = new User("dr.ananya", "hash", "Dr. Ananya Rao", Role.DOCTOR, "General Medicine", "Room 1");
        doctorA.setId(10L);

        User doctorB = new User("dr.karthik", "hash", "Dr. Karthik Menon", Role.DOCTOR, "Internal Medicine", "Room 2");
        doctorB.setId(20L);

        QueueEntry doctorAEntry = new QueueEntry();
        doctorAEntry.setId(99L);
        doctorAEntry.setDoctor(doctorA);
        doctorAEntry.setStatus(QueueStatus.IN_CONSULTATION);

        when(queueEntryRepository.findWithUsersById(99L)).thenReturn(Optional.of(doctorAEntry));

        ClinicUserDetails doctorBPrincipal = new ClinicUserDetails(doctorB);

        assertThrows(AccessDeniedException.class, () -> queueService.markPatientDone(99L, doctorBPrincipal));
    }

    @Test
    void publicDisplayDtoContainsZeroPatientPiiFields() {
        List<String> publicFields = Arrays.stream(DoctorPublicQueueDto.class.getRecordComponents())
            .map(RecordComponent::getName)
            .toList();

        assertFalse(publicFields.contains("patientName"));
        assertFalse(publicFields.contains("patientMobile"));
        assertFalse(publicFields.contains("patientAge"));
        assertTrue(publicFields.contains("currentlyServing"));
        assertTrue(publicFields.contains("nextUp"));

        List<String> rootFields = Arrays.stream(PublicDisplayResponse.class.getRecordComponents())
            .map(RecordComponent::getName)
            .toList();
        assertEquals(List.of("queueDate", "updatedAt", "doctors"), rootFields);
    }
}
