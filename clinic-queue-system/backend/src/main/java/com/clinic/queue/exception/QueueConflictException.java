package com.clinic.queue.exception;

public class QueueConflictException extends RuntimeException {
    public QueueConflictException(String message) {
        super(message);
    }
}
