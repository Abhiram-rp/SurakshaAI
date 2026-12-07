package com.backend.SurakshaDental.service;

import com.backend.SurakshaDental.exception.PatientNotFoundException;
import com.backend.SurakshaDental.exception.PaymentNotFoundException;
import com.backend.SurakshaDental.model.Payment;
import com.backend.SurakshaDental.repository.PatientRepository;
import com.backend.SurakshaDental.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final PatientRepository patientRepository;

    @Override
    public Payment recordPayment(Payment payment) {
        validatePatientExists(payment.getPatientId());

        // If payment is cleared, force balance to 0
        if (payment.isPaymentCleared()) {
            payment.setBalanceAmount(BigDecimal.ZERO);
        }

        payment.setId(null);
        return paymentRepository.save(payment);
    }

    @Override
    public Payment getPaymentById(String id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> new PaymentNotFoundException(id));
    }

    @Override
    public List<Payment> getPaymentsByPatientId(String patientId) {
        validatePatientExists(patientId);
        return paymentRepository.findByPatientIdOrderByCreatedDateDesc(patientId);
    }

    @Override
    public Payment updatePayment(String id, Payment updatedPayment) {
        Payment existing = paymentRepository.findById(id)
                .orElseThrow(() -> new PaymentNotFoundException(id));

        validatePatientExists(updatedPayment.getPatientId());

        if (updatedPayment.isPaymentCleared()) {
            updatedPayment.setBalanceAmount(BigDecimal.ZERO);
        }

        existing.setTreatmentSpeciality(updatedPayment.getTreatmentSpeciality());
        existing.setPaymentMode(updatedPayment.getPaymentMode());
        existing.setAmountPaid(updatedPayment.getAmountPaid());
        existing.setBalanceAmount(updatedPayment.getBalanceAmount());
        existing.setPaymentCleared(updatedPayment.isPaymentCleared());

        return paymentRepository.save(existing);
    }

    @Override
    public void deletePayment(String id) {
        if (!paymentRepository.existsById(id)) {
            throw new PaymentNotFoundException(id);
        }
        paymentRepository.deleteById(id);
    }

    @Override
    public List<Payment> getPendingPayments() {
        return paymentRepository.findByPaymentClearedFalseOrderByCreatedDateDesc();
    }

    private void validatePatientExists(String patientId) {
        if (!patientRepository.existsById(patientId)) {
            throw new PatientNotFoundException(patientId);
        }
    }
}