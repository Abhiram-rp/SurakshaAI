package com.backend.SurakshaDental.repository;

import com.backend.SurakshaDental.model.RecordOfVisit;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RecordOfVisitRepository extends MongoRepository<RecordOfVisit, String> {

    List<RecordOfVisit> findByPatientId(String patientId);

    List<RecordOfVisit> findByPatientIdOrderByCreatedDateDesc(String patientId);

    void deleteByPatientId(String patientId);
}
