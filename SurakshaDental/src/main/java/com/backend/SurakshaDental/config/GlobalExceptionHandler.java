package com.backend.SurakshaDental.config;

import com.backend.SurakshaDental.dto.ErrorResponse;
import com.backend.SurakshaDental.exception.PatientNotFoundException;
import com.backend.SurakshaDental.exception.PaymentNotFoundException;
import com.backend.SurakshaDental.exception.RecordOfVisitNotFoundException;
import com.mongodb.MongoException;
import com.mongodb.MongoSocketException;
import com.mongodb.MongoTimeoutException;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@RestControllerAdvice
public class GlobalExceptionHandler {

    // ---------- Domain-specific ----------

    @ExceptionHandler(PatientNotFoundException.class)
    public ResponseEntity<ErrorResponse> handlePatientNotFound(
            PatientNotFoundException ex, HttpServletRequest request) {

        return buildResponse(HttpStatus.NOT_FOUND, ex.getMessage(), request, null);
    }

    @ExceptionHandler(RecordOfVisitNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleRecordOfVisitNotFound(
            RecordOfVisitNotFoundException ex, HttpServletRequest request) {

        return buildResponse(HttpStatus.NOT_FOUND, ex.getMessage(), request, null);
    }

    @ExceptionHandler(PaymentNotFoundException.class)
    public ResponseEntity<ErrorResponse> handlePaymentNotFound(
            PaymentNotFoundException ex, HttpServletRequest request) {
        return buildResponse(HttpStatus.NOT_FOUND, ex.getMessage(), request, null);
    }

    // ---------- Validation (e.g. @Valid on request body) ----------

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidationErrors(
            MethodArgumentNotValidException ex, HttpServletRequest request) {

        List<String> details = ex.getBindingResult().getFieldErrors().stream()
                .map(FieldError::getDefaultMessage)
                .collect(Collectors.toList());

        return buildResponse(HttpStatus.BAD_REQUEST, "Validation failed", request, details);
    }

    // ---------- Malformed JSON / wrong types in request body ----------

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErrorResponse> handleUnreadableBody(
            HttpMessageNotReadableException ex, HttpServletRequest request) {

        return buildResponse(HttpStatus.BAD_REQUEST,
                "Malformed request body. Please check your JSON syntax.", request, null);
    }

    // ---------- Wrong type in path variable / query param (e.g. ?age=abc) ----------

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ErrorResponse> handleTypeMismatch(
            MethodArgumentTypeMismatchException ex, HttpServletRequest request) {

        String message = String.format("Invalid value '%s' for parameter '%s'",
                ex.getValue(), ex.getName());

        return buildResponse(HttpStatus.BAD_REQUEST, message, request, null);
    }

    // ---------- Invalid MongoDB ObjectId format (e.g. malformed id in path) ----------

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErrorResponse> handleIllegalArgument(
            IllegalArgumentException ex, HttpServletRequest request) {

        return buildResponse(HttpStatus.BAD_REQUEST,
                "Invalid request: " + ex.getMessage(), request, null);
    }

    // ---------- Duplicate key violations (e.g. unique index on phone) ----------

    @ExceptionHandler(DuplicateKeyException.class)
    public ResponseEntity<ErrorResponse> handleDuplicateKey(
            DuplicateKeyException ex, HttpServletRequest request) {

        return buildResponse(HttpStatus.CONFLICT,
                "A record with this value already exists.", request, null);
    }

    // ---------- MongoDB connectivity issues ----------

    @ExceptionHandler({MongoSocketException.class, MongoTimeoutException.class})
    public ResponseEntity<ErrorResponse> handleMongoConnectivity(
            MongoException ex, HttpServletRequest request) {

        return buildResponse(HttpStatus.SERVICE_UNAVAILABLE,
                "Database is currently unavailable. Please try again later.", request, null);
    }

    // ---------- Any other Mongo / Spring Data error ----------

    @ExceptionHandler({MongoException.class, DataAccessException.class})
    public ResponseEntity<ErrorResponse> handleDatabaseError(
            Exception ex, HttpServletRequest request) {

        return buildResponse(HttpStatus.INTERNAL_SERVER_ERROR,
                "A database error occurred.", request, null);
    }

    // ---------- Catch-all fallback ----------

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGenericException(
            Exception ex, HttpServletRequest request) {
        ex.printStackTrace();
        return buildResponse(HttpStatus.INTERNAL_SERVER_ERROR,
                "An unexpected error occurred. Please try again later.", request, null);
    }

    // ---------- Helper ----------

    private ResponseEntity<ErrorResponse> buildResponse(
            HttpStatus status, String message, HttpServletRequest request, List<String> details) {

        ErrorResponse error = ErrorResponse.builder()
                .timestamp(LocalDateTime.now())
                .status(status.value())
                .error(status.getReasonPhrase())
                .message(message)
                .path(request.getRequestURI())
                .details(details)
                .build();

        return new ResponseEntity<>(error, status);
    }
}