package com.hms.hospitalmanagementsystem.service;

import com.hms.hospitalmanagementsystem.entity.Payment;
import com.hms.hospitalmanagementsystem.entity.Admission;
import com.hms.hospitalmanagementsystem.repository.PaymentRepository;
import com.hms.hospitalmanagementsystem.repository.AdmissionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.hms.hospitalmanagementsystem.service.BillingService;

import java.math.BigDecimal;
import java.util.List;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final AdmissionRepository admissionRepository;
    private final BillingService billingService;

    public PaymentService(
            PaymentRepository paymentRepository,
            AdmissionRepository admissionRepository,
            BillingService billingService) {

        this.paymentRepository = paymentRepository;
        this.admissionRepository = admissionRepository;
        this.billingService = billingService;
    }

    @Transactional
    public Payment createPayment(Long admissionId, Payment payment) {

        Admission admission = admissionRepository.findById(admissionId)
                .orElseThrow(() ->
                        new RuntimeException("Admission not found"));

        if (!"ADMITTED".equals(admission.getStatus())) {
            throw new RuntimeException("Patient is not currently admitted");
        }

        if (payment.getAmount() == null ||
                payment.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Payment amount must be greater than zero");
        }

        if (payment.getMethod() == null || payment.getMethod().isBlank()) {
            throw new RuntimeException("Payment method is required");
        }

        BigDecimal totalAmount = billingService
                .calculateBillingBreakdown(admissionId)
                .getTotalAmount();

        BigDecimal insuranceCoverage = admission.getInsuranceCoverage() != null
            ? BigDecimal.valueOf(admission.getInsuranceCoverage())
            : BigDecimal.ZERO;

        BigDecimal deposit = admission.getDeposit() != null
                ? admission.getDeposit()
                : BigDecimal.ZERO;

        BigDecimal patientAmount = totalAmount
                .multiply(BigDecimal.ONE.subtract(
                        insuranceCoverage.divide(
                                BigDecimal.valueOf(100), 4,
                                java.math.RoundingMode.HALF_UP
                        )
                ))
                .subtract(deposit);

        BigDecimal previousPayments = paymentRepository
                .findByAdmissionId(admissionId)
                .stream()
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal balanceDue = patientAmount.subtract(previousPayments);

        if (payment.getAmount().compareTo(balanceDue) > 0) {
            throw new RuntimeException(
                    "Payment amount cannot exceed the remaining balance: " + balanceDue
            );
        }

        payment.setAdmission(admission);

        return paymentRepository.save(payment);
    }

    public List<Payment> getPaymentsByAdmission(Long admissionId) {

        if (!admissionRepository.existsById(admissionId)) {
            throw new RuntimeException("Admission not found");
        }

        return paymentRepository.findByAdmissionId(admissionId);
    }

    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }
}