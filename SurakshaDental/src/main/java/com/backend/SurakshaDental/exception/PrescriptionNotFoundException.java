package com.backend.SurakshaDental.exception;

public class PrescriptionNotFoundException extends RuntimeException {
    public PrescriptionNotFoundException(String id) {
        super("Prescription not found with id: " + id);
    }
}
