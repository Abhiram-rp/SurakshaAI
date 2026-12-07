package com.backend.SurakshaDental.model;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "records_of_visit")
public class RecordOfVisit {

    @Id
    private String id;

    @NotBlank(message = "Patient ID is required")
    @Indexed
    private String patientId;

    @NotBlank(message = "Chief complaint is required")
    @Size(max = 1000, message = "Chief complaint cannot exceed 1000 characters")
    private String chiefComplaint;

    @Valid
    private QuadrantNotes findings;

    @Size(max = 1000, message = "Medical history cannot exceed 1000 characters")
    private String medicalHistory;

    @NotBlank(message = "Diagnosis is required")
    @Size(max = 1000, message = "Diagnosis cannot exceed 1000 characters")
    private String diagnosis;

    @Valid
    private QuadrantNotes treatmentPlan;

    @Size(max = 1000, message = "Advice cannot exceed 1000 characters")
    private String advice;

    private List<AdvisedInvestigation> advisedInvestigations;

    @NotBlank(message = "Treatment type is required")
    @Size(max = 200, message = "Treatment type cannot exceed 200 characters")
    private String treatmentType;

    private List<@Valid MedicineItem> medicines;

    @Future(message = "Follow-up date must be in the future")
    private LocalDate followUpDate;

    @CreatedDate
    private LocalDateTime createdDate;
}
