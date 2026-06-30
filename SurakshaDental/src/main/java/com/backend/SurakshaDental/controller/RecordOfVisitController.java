package com.backend.SurakshaDental.controller;

import com.backend.SurakshaDental.model.RecordOfVisit;
import com.backend.SurakshaDental.service.RecordOfVisitService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/records-of-visit")
@RequiredArgsConstructor
public class RecordOfVisitController {

    private final RecordOfVisitService recordOfVisitService;

    @PostMapping
    public ResponseEntity<RecordOfVisit> createRecordOfVisit(@Valid @RequestBody RecordOfVisit record) {
        RecordOfVisit created = recordOfVisitService.createRecordOfVisit(record);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    public ResponseEntity<RecordOfVisit> getRecordOfVisitById(@PathVariable String id) {
        return ResponseEntity.ok(recordOfVisitService.getRecordOfVisitById(id));
    }

    @GetMapping
    public ResponseEntity<List<RecordOfVisit>> getAllRecordsOfVisit() {
        return ResponseEntity.ok(recordOfVisitService.getAllRecordsOfVisit());
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<RecordOfVisit>> getRecordsOfVisitByPatientId(@PathVariable String patientId) {
        return ResponseEntity.ok(recordOfVisitService.getRecordsOfVisitByPatientId(patientId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RecordOfVisit> updateRecordOfVisit(
            @PathVariable String id, @Valid @RequestBody RecordOfVisit record) {
        return ResponseEntity.ok(recordOfVisitService.updateRecordOfVisit(id, record));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRecordOfVisit(@PathVariable String id) {
        recordOfVisitService.deleteRecordOfVisit(id);
        return ResponseEntity.noContent().build();
    }
}