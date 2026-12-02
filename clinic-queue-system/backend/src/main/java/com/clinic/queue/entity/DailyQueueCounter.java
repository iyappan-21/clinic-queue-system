package com.clinic.queue.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDate;

@Entity
@Table(name = "daily_queue_counters")
public class DailyQueueCounter {

    @Id
    @Column(name = "queue_date", nullable = false)
    private LocalDate queueDate;

    @Column(name = "last_number", nullable = false)
    private int lastNumber;

    public DailyQueueCounter() {
    }

    public DailyQueueCounter(LocalDate queueDate, int lastNumber) {
        this.queueDate = queueDate;
        this.lastNumber = lastNumber;
    }

    public LocalDate getQueueDate() {
        return queueDate;
    }

    public void setQueueDate(LocalDate queueDate) {
        this.queueDate = queueDate;
    }

    public int getLastNumber() {
        return lastNumber;
    }

    public void setLastNumber(int lastNumber) {
        this.lastNumber = lastNumber;
    }
}
