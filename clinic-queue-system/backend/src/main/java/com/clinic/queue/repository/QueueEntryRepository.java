package com.clinic.queue.repository;

import com.clinic.queue.entity.QueueEntry;
import com.clinic.queue.entity.QueueStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface QueueEntryRepository extends JpaRepository<QueueEntry, Long> {

    @EntityGraph(attributePaths = {"doctor", "registeredBy"})
    List<QueueEntry> findByQueueDateOrderByQueueNumberAsc(LocalDate queueDate);

    @EntityGraph(attributePaths = {"doctor", "registeredBy"})
    List<QueueEntry> findByQueueDateAndDoctorIdOrderByQueueNumberAsc(LocalDate queueDate, Long doctorId);

    @EntityGraph(attributePaths = {"doctor", "registeredBy"})
    List<QueueEntry> findByQueueDateAndDoctorIdAndStatusOrderByQueueNumberAsc(
        LocalDate queueDate, Long doctorId, QueueStatus status
    );

    @EntityGraph(attributePaths = {"doctor", "registeredBy"})
    Optional<QueueEntry> findFirstByQueueDateAndDoctorIdAndStatusOrderByQueueNumberAsc(
        LocalDate queueDate, Long doctorId, QueueStatus status
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT q FROM QueueEntry q
        JOIN FETCH q.doctor
        JOIN FETCH q.registeredBy
        WHERE q.queueDate = :queueDate
          AND q.doctor.id = :doctorId
          AND q.status = :status
        ORDER BY q.queueNumber ASC
        """)
    List<QueueEntry> findWaitingForUpdate(
        @Param("queueDate") LocalDate queueDate,
        @Param("doctorId") Long doctorId,
        @Param("status") QueueStatus status,
        Pageable pageable
    );

    long countByQueueDateAndDoctorIdAndStatus(LocalDate queueDate, Long doctorId, QueueStatus status);

    boolean existsByQueueDateAndDoctorIdAndStatus(LocalDate queueDate, Long doctorId, QueueStatus status);

    @EntityGraph(attributePaths = {"doctor", "registeredBy"})
    Optional<QueueEntry> findWithUsersById(Long id);

    /**
     * Strictly fetches ONLY queue_code strings for the public waiting room display.
     * Patient names and mobile numbers are never even loaded from PostgreSQL.
     */
    @Query("""
        SELECT q.queueCode FROM QueueEntry q
        WHERE q.queueDate = :queueDate
          AND q.doctor.id = :doctorId
          AND q.status = :status
        ORDER BY q.queueNumber ASC
        """)
    List<String> findQueueCodesOnly(
        @Param("queueDate") LocalDate queueDate,
        @Param("doctorId") Long doctorId,
        @Param("status") QueueStatus status,
        Pageable pageable
    );
}
