package com.backend.SurakshaDental.service;
import com.backend.SurakshaDental.model.Patient;

import java.util.List;

public interface PatientService {

    Patient createPatient(Patient patient);

    Patient getPatientById(String id);

    List<Patient> getAllPatients();

    Patient updatePatient(String id, Patient patient);

    void deletePatient(String id);
}