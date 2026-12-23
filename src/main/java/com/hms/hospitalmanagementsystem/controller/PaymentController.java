package com.hms.hospitalmanagementsystem.controller;

import com.hms.hospitalmanagementsystem.entity.Payment;
import com.hms.hospitalmanagementsystem.service.PaymentService;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admissions/{admissionId}/payments")
@CrossOrigin(origins = "http://localhost:5173")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping
    public Payment createPayment(
            @PathVariable Long admissionId,
            @RequestBody Payment payment) {

        return paymentService.createPayment(admissionId, payment);
    }

    @GetMapping
    public List<Payment> getPayments(
            @PathVariable Long admissionId) {

        return paymentService.getPaymentsByAdmission(admissionId);
    }

    @GetMapping("/all")
    public List<Payment> getAllPayments() {
        return paymentService.getAllPayments();
    }
}