package com.backend.SurakshaDental.repository;

import com.backend.SurakshaDental.model.Gender;
import com.backend.SurakshaDental.model.Patient;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PatientRepository extends MongoRepository<Patient, String> {

    // Find by exact phone number
    List<Patient> findByPhone(String phone);

    // Find by name (case-insensitive, partial match)
    List<Patient> findByNameContainingIgnoreCase(String name);

    List<Patient> findTop5ByNameContainingIgnoreCase(String name);

    List<Patient> findTop5ByPhoneContaining(String phone);

    // Find by gender
    List<Patient> findByGender(Gender gender);

    // Find by age range
    List<Patient> findByAgeBetween(Integer minAge, Integer maxAge);

    // Find patients who have a specific allergy
    List<Patient> findByAllergiesContaining(String allergy);
}
