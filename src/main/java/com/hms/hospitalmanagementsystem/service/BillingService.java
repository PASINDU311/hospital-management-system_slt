package com.hms.hospitalmanagementsystem.service;

import com.hms.hospitalmanagementsystem.entity.Admission;
import com.hms.hospitalmanagementsystem.entity.Billing;
import com.hms.hospitalmanagementsystem.entity.MedicineDispensing;
import com.hms.hospitalmanagementsystem.entity.Patient;
import com.hms.hospitalmanagementsystem.repository.BillingRepository;
import com.hms.hospitalmanagementsystem.repository.PatientRepository;
import com.hms.hospitalmanagementsystem.repository.MedicineDispensingRepository;
import com.hms.hospitalmanagementsystem.service.AdmissionService;
import com.hms.hospitalmanagementsystem.dto.BillingBreakdown;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class BillingService {

    private final BillingRepository billingRepository;
    private final PatientRepository patientRepository;
    private final MedicineDispensingRepository medicineDispensingRepository;
    private final AdmissionService admissionService;

    public BillingService(
            BillingRepository billingRepository,
            PatientRepository patientRepository,
            MedicineDispensingRepository medicineDispensingRepository,
            AdmissionService admissionService) {

        this.billingRepository = billingRepository;
        this.patientRepository = patientRepository;
        this.medicineDispensingRepository = medicineDispensingRepository;
        this.admissionService = admissionService;
    }

    public List<Billing> getBillingByPatient(Long patientId) {
        if (!patientRepository.existsById(patientId)) {
            throw new RuntimeException("Patient not found with ID: " + patientId);
        }

        return billingRepository.findByPatientIdOrderByInvoiceDateDesc(patientId);
    }

    public Long getPatientIdByAdmission(Long admissionId) {

        Admission admission = admissionService.getAdmissionById(admissionId);

        return admission.getPatient().getId();
    }

    public BigDecimal calculateMedicineCharges(Long patientId) {

        List<MedicineDispensing> dispensings =
                medicineDispensingRepository.findByPatientId(patientId);

        BigDecimal medicineTotal = BigDecimal.ZERO;

        for (MedicineDispensing dispensing : dispensings) {

            BigDecimal unitPrice = dispensing.getUnitPrice();

            BigDecimal quantity = BigDecimal.valueOf(
                    dispensing.getQuantity()
            );

            medicineTotal = medicineTotal.add(
                    unitPrice.multiply(quantity)
            );
        }

        return medicineTotal;
    }

    public BigDecimal calculateMedicineChargesByAdmission(Long admissionId) {

        List<MedicineDispensing> dispensings =
                medicineDispensingRepository.findByAdmissionId(admissionId);

        BigDecimal medicineTotal = BigDecimal.ZERO;

        for (MedicineDispensing dispensing : dispensings) {

            BigDecimal unitPrice = dispensing.getUnitPrice();

            BigDecimal quantity = BigDecimal.valueOf(
                    dispensing.getQuantity()
            );

            medicineTotal = medicineTotal.add(
                    unitPrice.multiply(quantity)
            );
        }

        return medicineTotal;
    }

    public BillingBreakdown calculateBillingBreakdown(Long admissionId) {

        Admission admission = admissionService.getAdmissionById(admissionId);

        Long patientId = admission.getPatient().getId();

        BigDecimal roomCharges =
                admissionService.calculateRoomCharges(admissionId);

        BigDecimal nursingCharges =
                admissionService.calculateNursingCharges(admissionId);

        BigDecimal pharmacyCharges =
            calculateMedicineChargesByAdmission(admissionId);

        BigDecimal totalAmount = roomCharges
                .add(nursingCharges)
                .add(pharmacyCharges);

        return new BillingBreakdown(
                roomCharges,
                nursingCharges,
                pharmacyCharges,
                totalAmount
        );
    }

    public Billing createBilling(Long admissionId, Billing billing) {

        Admission admission = admissionService.getAdmissionById(admissionId);

        Patient patient = admission.getPatient();

        BigDecimal medicineCharges =
                calculateMedicineChargesByAdmission(admissionId);

        BigDecimal roomCharges =
                admissionService.calculateRoomCharges(admissionId);

        BigDecimal nursingCharges =
                admissionService.calculateNursingCharges(admissionId);

        BigDecimal total = medicineCharges
                .add(roomCharges)
                .add(nursingCharges);
        BigDecimal paid = billing.getPaidAmount();

        if (total == null || paid == null) {
            throw new RuntimeException("Total amount and paid amount are required.");
        }

        if (total.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Total amount must be greater than zero.");
        }

        if (paid.compareTo(BigDecimal.ZERO) < 0) {
            throw new RuntimeException("Paid amount cannot be negative.");
        }

        if (paid.compareTo(total) > 0) {
            throw new RuntimeException("Paid amount cannot exceed total amount.");
        }

        BigDecimal balance = total.subtract(paid);

        billing.setPatient(patient);
        billing.setInvoiceDate(LocalDate.now());
        billing.setTotalAmount(total);

        String invoiceNumber = "INV-"
                + LocalDate.now().toString().replace("-", "")
                + "-"
                + System.currentTimeMillis();

        billing.setInvoiceNumber(invoiceNumber);
        billing.setBalance(balance);

        if (balance.compareTo(BigDecimal.ZERO) == 0) {
            billing.setPaymentStatus("Paid");
        } else if (paid.compareTo(BigDecimal.ZERO) > 0) {
            billing.setPaymentStatus("Partially Paid");
        } else {
            billing.setPaymentStatus("Pending");
        }

        return billingRepository.save(billing);
    }

    public void deleteBilling(Long billingId) {
        Billing billing = billingRepository.findById(billingId)
                .orElseThrow(() -> new RuntimeException(
                        "Billing record not found with ID: " + billingId));

        billingRepository.delete(billing);
    }
}