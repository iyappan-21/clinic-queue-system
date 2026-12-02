package com.clinic.queue.controller;

import com.clinic.queue.dto.PublicDisplayResponse;
import com.clinic.queue.service.QueueService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public")
public class PublicDisplayController {

    private final QueueService queueService;

    public PublicDisplayController(QueueService queueService) {
        this.queueService = queueService;
    }

    @GetMapping("/display")
    public ResponseEntity<PublicDisplayResponse> getPublicDisplay() {
        return ResponseEntity.ok(queueService.getPublicDisplay());
    }
}
