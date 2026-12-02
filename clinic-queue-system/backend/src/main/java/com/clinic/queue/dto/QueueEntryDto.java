package com.clinic.queue.dto;

import com.clinic.queue.entity.QueueEntry;
import com.clinic.queue.entity.QueueStatus;

import java.time.Instant;
import java.time.LocalDate;

/**
 * Staff-only DTO containing patient details and exact step timestamps.
 * NEVER exposed on public endpoints or public WebSocket topics.
 */
public record QueueEntryDto(
    Long id,
    LocalDate queueDate,
    int queueNumber,
    String queueCode,
    String patientName,
    int patientAge,
    String patientMobile,
    Long doctorId,
    String doctorName,
    String roomNumber,
    String registeredByName,
    QueueStatus status,
    Instant registeredAt,
    Instant calledAt,
    Instant completedAt
) {
    public static QueueEntryDto fromEntity(QueueEntry entry) {
        return new QueueEntryDto(
            entry.getId(),
            entry.getQueueDate(),
            entry.getQueueNumber(),
            entry.getQueueCode(),
            entry.getPatientName(),
            entry.getPatientAge(),
            entry.getPatientMobile(),
            entry.getDoctor().getId(),
            entry.getDoctor().getFullName(),
            entry.getDoctor().getRoomNumber(),
            entry.getRegisteredBy().getFullName(),
            entry.getStatus(),
            entry.getRegisteredAt(),
            entry.getCalledAt(),
            entry.getCompletedAt()
        );
    }
}
