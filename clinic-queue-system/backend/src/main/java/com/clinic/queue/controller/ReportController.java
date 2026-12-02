package com.clinic.queue.controller;

import com.clinic.queue.dto.QueueEntryDto;
import com.clinic.queue.security.ClinicUserDetails;
import com.clinic.queue.service.QueueService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
@PreAuthorize("hasAnyRole('FRONT_DESK', 'DOCTOR')")
public class ReportController {

    private final QueueService queueService;

    public ReportController(QueueService queueService) {
        this.queueService = queueService;
    }

    @GetMapping("/today")
    public ResponseEntity<List<QueueEntryDto>> getTodayReport(
        @AuthenticationPrincipal ClinicUserDetails userDetails
    ) {
        return ResponseEntity.ok(queueService.getTodayReport(userDetails));
    }
}
