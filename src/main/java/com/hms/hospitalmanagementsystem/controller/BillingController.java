package com.hms.hospitalmanagementsystem.controller;

import com.hms.hospitalmanagementsystem.entity.Billing;
import com.hms.hospitalmanagementsystem.service.BillingService;
import org.springframework.web.bind.annotation.*;
import com.hms.hospitalmanagementsystem.dto.BillingBreakdown;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class BillingController {

    private final BillingService billingService;

    public BillingController(BillingService billingService) {
        this.billingService = billingService;
    }

    @GetMapping("/patients/{patientId}/billing")
    public List<Billing> getBilling(@PathVariable Long patientId) {
        return billingService.getBillingByPatient(patientId);
    }

    @GetMapping("/admissions/{admissionId}/billing/breakdown")
    public BillingBreakdown getBillingBreakdown(
            @PathVariable Long admissionId) {

        return billingService.calculateBillingBreakdown(admissionId);
    }

    @PostMapping("/admissions/{admissionId}/billing")
    public Billing createBilling(
            @PathVariable Long admissionId,
            @RequestBody Billing billing) {
        return billingService.createBilling(admissionId, billing);
    }

    @DeleteMapping("/admissions/{admissionId}/billing/{billingId}")
    public void deleteBilling(
            @PathVariable Long admissionId,
            @PathVariable Long billingId) {
        billingService.deleteBilling(billingId);
    }
}