package com.clinic.queue.controller;

import com.clinic.queue.dto.AuthResponse;
import com.clinic.queue.dto.LoginRequest;
import com.clinic.queue.security.ClinicUserDetails;
import com.clinic.queue.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/me")
    public ResponseEntity<AuthResponse> me(@AuthenticationPrincipal ClinicUserDetails userDetails) {
        return ResponseEntity.ok(authService.toAuthResponse(null, userDetails));
    }
}
