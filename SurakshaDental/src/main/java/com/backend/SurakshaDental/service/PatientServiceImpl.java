package com.backend.SurakshaDental.service;

import com.backend.SurakshaDental.exception.PatientNotFoundException;
import com.backend.SurakshaDental.model.Patient;
import com.backend.SurakshaDental.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PatientServiceImpl implements PatientService{
    private final PatientRepository patientRepository;

    @Override
    public Patient createPatient(Patient patient) {
        // Ensure id is null so MongoDB generates a new one,
        // even if the client accidentally sends one.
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

        return patientRepository.save(existingPatient);
    }

    @Override
    public void deletePatient(String id) {
        if (!patientRepository.existsById(id)) {
            throw new PatientNotFoundException(id);
        }
        patientRepository.deleteById(id);
    }
}
