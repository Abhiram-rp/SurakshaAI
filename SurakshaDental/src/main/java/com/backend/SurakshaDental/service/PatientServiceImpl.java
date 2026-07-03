package com.backend.SurakshaDental.service;
import com.backend.SurakshaDental.exception.PatientNotFoundException;
import com.backend.SurakshaDental.model.Patient;
import com.backend.SurakshaDental.model.Payment;
import com.backend.SurakshaDental.repository.PatientRepository;
import com.backend.SurakshaDental.repository.PaymentRepository;
import com.backend.SurakshaDental.repository.RecordOfVisitRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PatientServiceImpl implements PatientService {

    private final PatientRepository patientRepository;
    private final RecordOfVisitRepository recordOfVisitRepository;
    private final PaymentRepository paymentRepository;

    @Override
    public Patient createPatient(Patient patient) {
        patient.setId(null);
        return patientRepository.save(patient);
    }

    @Override
    public Patient getPatientById(String id) {
        return patientRepository.findById(id)
                .orElseThrow(() -> new PatientNotFoundException(id));
    }

    @Override
    public List<Patient> getAllPatients() {
        return patientRepository.findAll();
    }

    @Override
    public Patient updatePatient(String id, Patient updatedPatient) {
        Patient existingPatient = patientRepository.findById(id)
                .orElseThrow(() -> new PatientNotFoundException(id));

        existingPatient.setName(updatedPatient.getName());
        existingPatient.setAge(updatedPatient.getAge());
        existingPatient.setGender(updatedPatient.getGender());
        existingPatient.setPhone(updatedPatient.getPhone());
        existingPatient.setAllergies(updatedPatient.getAllergies());
        existingPatient.setMedicalHistoryNotes(updatedPatient.getMedicalHistoryNotes());
        existingPatient.setTreatmentPlan(updatedPatient.getTreatmentPlan());

        return patientRepository.save(existingPatient);
    }

    @Override
    public List<Payment> getPendingPayments() {
        return paymentRepository.findByPaymentClearedFalseOrderByCreatedDateDesc();
    }

    @Override
    public void deletePatient(String id) {
        if (!patientRepository.existsById(id)) {
            throw new PatientNotFoundException(id);
        }

        // Cascade delete: remove all prescriptions tied to this patient first,
        // so no orphaned records remain once the patient itself is gone.
        recordOfVisitRepository.deleteByPatientId(id);
        paymentRepository.deleteByPatientId(id);
        patientRepository.deleteById(id);
    }
}