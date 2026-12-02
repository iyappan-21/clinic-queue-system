package com.clinic.queue.dto;

import java.util.List;

public record DoctorDashboardResponse(
    DoctorSummaryDto doctor,
    QueueEntryDto currentPatient,
    List<QueueEntryDto> waitingQueue,
    long completedTodayCount
) {}
