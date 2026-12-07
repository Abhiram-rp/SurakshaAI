package com.backend.SurakshaDental.service;

import com.backend.SurakshaDental.model.Payment;

import java.util.List;

public interface PaymentService {

    Payment recordPayment(Payment payment);

    Payment getPaymentById(String id);

    List<Payment> getPaymentsByPatientId(String patientId);

    Payment updatePayment(String id, Payment payment);

    void deletePayment(String id);

    List<Payment> getPendingPayments();
}