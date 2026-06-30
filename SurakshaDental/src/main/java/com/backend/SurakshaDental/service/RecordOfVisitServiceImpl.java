package com.backend.SurakshaDental.service;

import com.backend.SurakshaDental.exception.PatientNotFoundException;
import com.backend.SurakshaDental.exception.RecordOfVisitNotFoundException;
import com.backend.SurakshaDental.model.RecordOfVisit;
import com.backend.SurakshaDental.repository.PatientRepository;
import com.backend.SurakshaDental.repository.RecordOfVisitRepository;
import com.backend.SurakshaDental.service.RecordOfVisitService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RecordOfVisitServiceImpl implements RecordOfVisitService {

    private final RecordOfVisitRepository recordOfVisitRepository;
    private final PatientRepository patientRepository;

    @Override
    public RecordOfVisit createRecordOfVisit(RecordOfVisit record) {
        validatePatientExists(record.getPatientId());

        record.setId(null);
        return recordOfVisitRepository.save(record);
    }

    @Override
    public RecordOfVisit getRecordOfVisitById(String id) {
        return recordOfVisitRepository.findById(id)
                .orElseThrow(() -> new RecordOfVisitNotFoundException(id));
    }

    @Override
    public List<RecordOfVisit> getAllRecordsOfVisit() {
        return recordOfVisitRepository.findAll();
    }

    @Override
    public List<RecordOfVisit> getRecordsOfVisitByPatientId(String patientId) {
        validatePatientExists(patientId);
        return recordOfVisitRepository.findByPatientIdOrderByCreatedDateDesc(patientId);
    }

    @Override
    public RecordOfVisit updateRecordOfVisit(String id, RecordOfVisit updatedRecord) {
        RecordOfVisit existing = recordOfVisitRepository.findById(id)
                .orElseThrow(() -> new RecordOfVisitNotFoundException(id));

        validatePatientExists(updatedRecord.getPatientId());

        existing.setPatientId(updatedRecord.getPatientId());
        existing.setChiefComplaint(updatedRecord.getChiefComplaint());
        existing.setFindings(updatedRecord.getFindings());
        existing.setMedicalHistory(updatedRecord.getMedicalHistory());
        existing.setDiagnosis(updatedRecord.getDiagnosis());
        existing.setTreatmentPlan(updatedRecord.getTreatmentPlan());
        existing.setAdvice(updatedRecord.getAdvice());
        existing.setAdvisedInvestigations(updatedRecord.getAdvisedInvestigations());
        existing.setTreatmentType(updatedRecord.getTreatmentType());
        existing.setMedicines(updatedRecord.getMedicines());
        existing.setFollowUpDate(updatedRecord.getFollowUpDate());

        return recordOfVisitRepository.save(existing);
    }

    @Override
    public void deleteRecordOfVisit(String id) {
        if (!recordOfVisitRepository.existsById(id)) {
            throw new RecordOfVisitNotFoundException(id);
        }
        recordOfVisitRepository.deleteById(id);
    }

    private void validatePatientExists(String patientId) {
        if (!patientRepository.existsById(patientId)) {
            throw new PatientNotFoundException(patientId);
        }
    }
}