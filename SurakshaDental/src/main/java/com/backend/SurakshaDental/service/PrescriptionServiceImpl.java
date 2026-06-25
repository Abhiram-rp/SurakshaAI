package com.backend.SurakshaDental.service;

import com.backend.SurakshaDental.exception.PatientNotFoundException;
import com.backend.SurakshaDental.exception.PrescriptionNotFoundException;
import com.backend.SurakshaDental.model.Prescription;
import com.backend.SurakshaDental.repository.PatientRepository;
import com.backend.SurakshaDental.repository.PrescriptionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PrescriptionServiceImpl implements PrescriptionService {

    private final PrescriptionRepository prescriptionRepository;
    private final PatientRepository patientRepository;


    @Override
    public Prescription createPrescription(Prescription prescription) {
        validatePatientExists(prescription.getPatientId());

        prescription.setId(null);
        return prescriptionRepository.save(prescription);
    }

    @Override
    public Prescription getPrescriptionById(String id) {
        return prescriptionRepository.findById(id)
                .orElseThrow(() -> new PrescriptionNotFoundException(id));
    }

    @Override
    public List<Prescription> getAllPrescriptions() {
        return prescriptionRepository.findAll();
    }

    @Override
    public List<Prescription> getPrescriptionsByPatientId(String patientId) {
        validatePatientExists(patientId);
        return prescriptionRepository.findByPatientIdOrderByCreatedDateDesc(patientId);
    }

    @Override
    public Prescription updatePrescription(String id, Prescription updatedPrescription) {
        Prescription existing = prescriptionRepository.findById(id)
                .orElseThrow(() -> new PrescriptionNotFoundException(id));

        validatePatientExists(updatedPrescription.getPatientId());

        existing.setPatientId(updatedPrescription.getPatientId());
        existing.setMedicines(updatedPrescription.getMedicines());
        existing.setDiagnosis(updatedPrescription.getDiagnosis());
        existing.setAdvice(updatedPrescription.getAdvice());
        existing.setFollowUpDate(updatedPrescription.getFollowUpDate());
        // createdDate intentionally left untouched - it marks original creation, not last edit

        return prescriptionRepository.save(existing);
    }

    @Override
    public void deletePrescription(String id) {
        if (!prescriptionRepository.existsById(id)) {
            throw new PrescriptionNotFoundException(id);
        }
        prescriptionRepository.deleteById(id);
    }

    private void validatePatientExists(String patientId) {
        if (!patientRepository.existsById(patientId)) {
            throw new PatientNotFoundException(patientId);
        }
    }
}
