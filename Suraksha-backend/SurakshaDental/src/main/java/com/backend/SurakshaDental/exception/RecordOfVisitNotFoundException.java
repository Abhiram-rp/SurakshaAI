package com.backend.SurakshaDental.exception;

public class RecordOfVisitNotFoundException extends RuntimeException {
    public RecordOfVisitNotFoundException(String id) {
        super("Record of visit not found with id: " + id);
    }
}
