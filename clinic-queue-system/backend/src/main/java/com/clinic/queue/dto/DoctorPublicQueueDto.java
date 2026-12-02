package com.clinic.queue.dto;

import java.util.List;

/**
 * Strictly privacy-safe DTO for the public waiting room screen.
 * Contains ONLY doctor metadata and queue codes — zero patient PII.
 */
public record DoctorPublicQueueDto(
    Long doctorId,
    String doctorName,
    String specialty,
    String roomNumber,
    String currentlyServing,
    List<String> nextUp
) {}
