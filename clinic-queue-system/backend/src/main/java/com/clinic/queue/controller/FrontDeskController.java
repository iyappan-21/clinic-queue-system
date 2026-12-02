package com.clinic.queue.controller;

import com.clinic.queue.dto.DoctorSummaryDto;
import com.clinic.queue.dto.QueueEntryDto;
import com.clinic.queue.dto.RegisterPatientRequest;
import com.clinic.queue.security.ClinicUserDetails;
import com.clinic.queue.service.QueueService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/desk")
@PreAuthorize("hasRole('FRONT_DESK')")
public class FrontDeskController {

    private final QueueService queueService;

    public FrontDeskController(QueueService queueService) {
        this.queueService = queueService;
    }

    @GetMapping("/doctors")
    public ResponseEntity<List<DoctorSummaryDto>> listDoctors() {
        return ResponseEntity.ok(queueService.listActiveDoctors());
    }

    @PostMapping("/patients")
    public ResponseEntity<QueueEntryDto> registerPatient(
        @Valid @RequestBody RegisterPatientRequest request,
        @AuthenticationPrincipal ClinicUserDetails deskUser
    ) {
        QueueEntryDto created = queueService.registerPatient(request, deskUser);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/queue/today")
    public ResponseEntity<List<QueueEntryDto>> getTodayQueue() {
        return ResponseEntity.ok(queueService.getTodayQueueForDesk());
    }
}
