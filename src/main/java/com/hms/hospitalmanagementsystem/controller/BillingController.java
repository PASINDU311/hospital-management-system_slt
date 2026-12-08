package com.hms.hospitalmanagementsystem.controller;

import com.hms.hospitalmanagementsystem.entity.Billing;
import com.hms.hospitalmanagementsystem.service.BillingService;
import org.springframework.web.bind.annotation.*;
import com.hms.hospitalmanagementsystem.dto.BillingBreakdown;

import java.util.List;

@RestController
@RequestMapping("/api/admissions/{admissionId}/billing")
@CrossOrigin(origins = "http://localhost:5173")
public class BillingController {

    private final BillingService billingService;

    public BillingController(BillingService billingService) {
        this.billingService = billingService;
    }

    @GetMapping
    public List<Billing> getBilling(@PathVariable Long admissionId) {

        Long patientId = billingService.getPatientIdByAdmission(admissionId);

        return billingService.getBillingByPatient(patientId);
    }

    @GetMapping("/breakdown")
    public BillingBreakdown getBillingBreakdown(
            @PathVariable Long admissionId) {

        return billingService.calculateBillingBreakdown(admissionId);
    }

    @PostMapping
    public Billing createBilling(
            @PathVariable Long admissionId,
            @RequestBody Billing billing) {
        return billingService.createBilling(admissionId, billing);
    }

    @DeleteMapping("/{billingId}")
    public void deleteBilling(
            @PathVariable Long admissionId,
            @PathVariable Long billingId) {
        billingService.deleteBilling(billingId);
    }
}