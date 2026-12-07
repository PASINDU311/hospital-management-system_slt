package com.hms.hospitalmanagementsystem.service;

import com.hms.hospitalmanagementsystem.entity.Medicine;
import com.hms.hospitalmanagementsystem.entity.MedicineDispensing;
import com.hms.hospitalmanagementsystem.repository.MedicineDispensingRepository;
import com.hms.hospitalmanagementsystem.repository.MedicineRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.hms.hospitalmanagementsystem.entity.Patient;
import com.hms.hospitalmanagementsystem.repository.PatientRepository;

import java.util.List;

@Service
public class MedicineDispensingService {

    private final MedicineDispensingRepository dispensingRepository;
    private final MedicineRepository medicineRepository;
    private final PatientRepository patientRepository;
    private final MedicineBatchService batchService;

    public MedicineDispensingService(
            MedicineDispensingRepository dispensingRepository,
            MedicineRepository medicineRepository,
            MedicineBatchService batchService,
            PatientRepository patientRepository) {

        this.dispensingRepository = dispensingRepository;
        this.medicineRepository = medicineRepository;
        this.batchService = batchService;
        this.patientRepository = patientRepository;
    }

    @Transactional
    public MedicineDispensing dispenseMedicine(MedicineDispensing dispensing) {

        if (dispensing.getPatientName() == null ||
                dispensing.getPatientName().isBlank()) {
            throw new RuntimeException("Patient name is required.");
        }

        if (dispensing.getPrescriptionId() == null ||
                dispensing.getPrescriptionId().isBlank()) {
            throw new RuntimeException("Prescription ID is required.");
        }

        if (dispensing.getDosage() == null ||
                dispensing.getDosage().isBlank()) {
            throw new RuntimeException("Dosage is required.");
        }

        if (dispensing.getMedicine() == null ||
                dispensing.getMedicine().getId() == null) {
            throw new RuntimeException("Medicine is required.");
        }

        if (dispensing.getQuantity() == null ||
                dispensing.getQuantity() <= 0) {
            throw new RuntimeException("Quantity must be greater than zero.");
        }

        if (dispensing.getPatient() == null ||
                dispensing.getPatient().getId() == null) {
            throw new RuntimeException("Patient ID is required.");
        }

        Patient patient = patientRepository.findById(
                dispensing.getPatient().getId()
        ).orElseThrow(() ->
                new RuntimeException("Patient not found."));

        Long medicineId = dispensing.getMedicine().getId();

        Medicine medicine = medicineRepository.findById(medicineId)
                .orElseThrow(() ->
                        new RuntimeException("Medicine not found."));

        if (!Boolean.TRUE.equals(medicine.getActive())) {
            throw new RuntimeException("Cannot dispense an inactive medicine.");
        }

        batchService.dispenseMedicine(
                medicineId,
                dispensing.getQuantity()
        );

        dispensing.setMedicine(medicine);
        dispensing.setPatient(patient);

        dispensing.setUnitPrice(medicine.getUnitPrice());

        return dispensingRepository.save(dispensing);
    }

    public List<MedicineDispensing> getAllDispensings() {
        return dispensingRepository.findAll();
    }
}