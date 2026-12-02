package com.clinic.queue.dto;

import com.clinic.queue.entity.Role;

public record AuthResponse(
    String token,
    Long userId,
    String username,
    String fullName,
    Role role,
    String specialty,
    String roomNumber
) {}
