package com.clinic.queue.service;

import com.clinic.queue.dto.AuthResponse;
import com.clinic.queue.dto.LoginRequest;
import com.clinic.queue.security.ClinicUserDetails;
import com.clinic.queue.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(AuthenticationManager authenticationManager, JwtService jwtService) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.username().trim(), request.password())
        );
        ClinicUserDetails userDetails = (ClinicUserDetails) authentication.getPrincipal();
        String token = jwtService.generateToken(userDetails);
        return toAuthResponse(token, userDetails);
    }

    public AuthResponse toAuthResponse(String token, ClinicUserDetails userDetails) {
        return new AuthResponse(
            token,
            userDetails.getId(),
            userDetails.getUsername(),
            userDetails.getFullName(),
            userDetails.getRole(),
            userDetails.getSpecialty(),
            userDetails.getRoomNumber()
        );
    }
}
