package com.backend.SurakshaDental.service;

import com.backend.SurakshaDental.model.RecordOfVisit;

import java.util.List;

public interface RecordOfVisitService {

    RecordOfVisit createRecordOfVisit(RecordOfVisit record);

    RecordOfVisit getRecordOfVisitById(String id);

    List<RecordOfVisit> getAllRecordsOfVisit();

    List<RecordOfVisit> getRecordsOfVisitByPatientId(String patientId);

    RecordOfVisit updateRecordOfVisit(String id, RecordOfVisit record);

    void deleteRecordOfVisit(String id);
}