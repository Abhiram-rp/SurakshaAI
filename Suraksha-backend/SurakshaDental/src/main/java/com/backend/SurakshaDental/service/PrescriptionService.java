package com.backend.SurakshaDental.service;

import com.backend.SurakshaDental.model.Prescription;

import java.util.List;

public interface PrescriptionService {

    Prescription createPrescription(Prescription prescription);

    Prescription getPrescriptionById(String id);

    List<Prescription> getAllPrescriptions();

    List<Prescription> getPrescriptionsByPatientId(String patientId);

    Prescription updatePrescription(String id, Prescription prescription);

    void deletePrescription(String id);
}
