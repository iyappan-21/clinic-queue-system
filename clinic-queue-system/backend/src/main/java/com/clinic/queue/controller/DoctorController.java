package com.clinic.queue.controller;

import com.clinic.queue.dto.DoctorDashboardResponse;
import com.clinic.queue.dto.QueueEntryDto;
import com.clinic.queue.security.ClinicUserDetails;
import com.clinic.queue.service.QueueService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/doctor")
@PreAuthorize("hasRole('DOCTOR')")
public class DoctorController {

    private final QueueService queueService;

    public DoctorController(QueueService queueService) {
        this.queueService = queueService;
    }

    @GetMapping("/queue")
    public ResponseEntity<DoctorDashboardResponse> getMyQueue(
        @AuthenticationPrincipal ClinicUserDetails doctorUser
    ) {
        return ResponseEntity.ok(queueService.getDoctorDashboard(doctorUser));
    }

    @PostMapping("/queue/call-next")
    public ResponseEntity<QueueEntryDto> callNext(
        @AuthenticationPrincipal ClinicUserDetails doctorUser
    ) {
        return ResponseEntity.ok(queueService.callNextPatient(doctorUser));
    }

    @PostMapping("/queue/{entryId}/done")
    public ResponseEntity<QueueEntryDto> markDone(
        @PathVariable Long entryId,
        @AuthenticationPrincipal ClinicUserDetails doctorUser
    ) {
        return ResponseEntity.ok(queueService.markPatientDone(entryId, doctorUser));
    }
}
