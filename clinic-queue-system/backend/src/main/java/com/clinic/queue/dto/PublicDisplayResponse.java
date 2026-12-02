package com.clinic.queue.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

/**
 * Strictly privacy-safe payload returned by GET /api/public/display
 * and broadcast to /topic/public-display.
 */
public record PublicDisplayResponse(
    LocalDate queueDate,
    Instant updatedAt,
    List<DoctorPublicQueueDto> doctors
) {}
