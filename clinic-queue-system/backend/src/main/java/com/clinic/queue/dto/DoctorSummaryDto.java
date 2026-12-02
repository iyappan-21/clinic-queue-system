package com.clinic.queue.dto;

public record DoctorSummaryDto(
    Long id,
    String fullName,
    String specialty,
    String roomNumber
) {}
