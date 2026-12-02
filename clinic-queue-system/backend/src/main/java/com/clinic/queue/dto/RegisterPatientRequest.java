package com.clinic.queue.dto;

import jakarta.validation.constraints.*;

public record RegisterPatientRequest(
    @NotBlank(message = "Patient name is required")
    @Size(max = 120, message = "Patient name must be at most 120 characters")
    String patientName,

    @NotNull(message = "Age is required")
    @Min(value = 0, message = "Age must be 0 or greater")
    @Max(value = 130, message = "Age must be 130 or less")
    Integer patientAge,

    @NotBlank(message = "Mobile number is required")
    @Pattern(regexp = "^[0-9+\\-\\s]{7,20}$", message = "Enter a valid mobile number (7-20 digits)")
    String patientMobile,

    @NotNull(message = "Doctor selection is required")
    Long doctorId
) {}
