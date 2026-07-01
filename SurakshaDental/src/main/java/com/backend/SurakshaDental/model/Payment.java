package com.backend.SurakshaDental.model;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "payments")
public class Payment {

    @Id
    private String id;

    @NotBlank(message = "Patient ID is required")
    @Indexed
    private String patientId;

    @NotNull(message = "Treatment speciality is required")
    private TreatmentSpeciality treatmentSpeciality;

    @NotNull(message = "Mode of payment is required")
    private PaymentMode paymentMode;

    @NotNull(message = "Amount paid is required")
    @DecimalMin(value = "0.0", message = "Amount paid must be at least 0")
    private BigDecimal amountPaid;

    @NotNull(message = "Balance amount is required")
    @DecimalMin(value = "0.0", message = "Balance must be at least 0")
    private BigDecimal balanceAmount;

    private boolean paymentCleared;

    @CreatedDate
    private LocalDateTime createdDate;
}