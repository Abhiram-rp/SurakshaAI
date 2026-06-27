package com.backend.SurakshaDental.repository;

import com.backend.SurakshaDental.model.Prescription;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PrescriptionRepository extends MongoRepository<Prescription, String> {

    List<Prescription> findByPatientId(String patientId);

    List<Prescription> findByPatientIdOrderByCreatedDateDesc(String patientId);

    void deleteByPatientId(String patientId);
}
