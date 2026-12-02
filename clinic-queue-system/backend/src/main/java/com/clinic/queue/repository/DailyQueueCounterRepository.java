package com.clinic.queue.repository;

import com.clinic.queue.entity.DailyQueueCounter;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.Optional;

public interface DailyQueueCounterRepository extends JpaRepository<DailyQueueCounter, LocalDate> {

    /**
     * Atomically initializes today's counter row if it does not yet exist.
     * Safe under concurrent first-of-the-day registrations from multiple desks.
     */
    @Modifying
    @Query(
        value = "INSERT INTO daily_queue_counters (queue_date, last_number) VALUES (:queueDate, 0) ON CONFLICT (queue_date) DO NOTHING",
        nativeQuery = true
    )
    void initCounterIfAbsent(@Param("queueDate") LocalDate queueDate);

    /**
     * Acquires a PostgreSQL row-level FOR UPDATE lock so concurrent desks
     * serialize cleanly and never receive the same daily queue number.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT c FROM DailyQueueCounter c WHERE c.queueDate = :queueDate")
    Optional<DailyQueueCounter> findByQueueDateForUpdate(@Param("queueDate") LocalDate queueDate);
}
