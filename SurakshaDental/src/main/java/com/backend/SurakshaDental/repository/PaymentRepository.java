package com.backend.SurakshaDental.repository;

import com.backend.SurakshaDental.model.Payment;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PaymentRepository extends MongoRepository<Payment, String> {

    List<Payment> findByPatientIdOrderByCreatedDateDesc(String patientId);

    void deleteByPatientId(String patientId);
}