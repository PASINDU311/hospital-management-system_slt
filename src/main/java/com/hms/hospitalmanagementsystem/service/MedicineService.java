
package com.hms.hospitalmanagementsystem.service;

import com.hms.hospitalmanagementsystem.entity.Medicine;
import com.hms.hospitalmanagementsystem.repository.MedicineRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MedicineService {

    private final MedicineRepository medicineRepository;

    public MedicineService(MedicineRepository medicineRepository) {
        this.medicineRepository = medicineRepository;
    }

    public List<Medicine> getAllMedicines() {
        return medicineRepository.findAll();
    }

    public List<Medicine> getActiveMedicines() {
        return medicineRepository.findByActiveTrue();
    }

    public Medicine getMedicineById(Long id) {
        return medicineRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Medicine not found with ID: " + id));
    }

    public Medicine createMedicine(Medicine medicine) {

        if (medicine.getName() == null ||
                medicine.getName().isBlank()) {
            throw new RuntimeException("Medicine name is required.");
        }

        if (medicine.getStrength() == null ||
                medicine.getStrength().isBlank()) {
            throw new RuntimeException("Medicine strength is required.");
        }

        if (medicineRepository.existsByNameIgnoreCaseAndStrengthIgnoreCase(
                medicine.getName().trim(),
                medicine.getStrength().trim())) {
            throw new RuntimeException("Medicine already exists.");
        }

        medicine.setName(medicine.getName().trim());
        medicine.setStrength(medicine.getStrength().trim());

        return medicineRepository.save(medicine);
    }

    public Medicine updateMedicine(Long id, Medicine updatedMedicine) {

        Medicine existingMedicine = getMedicineById(id);

        if (updatedMedicine.getName() != null) {
            existingMedicine.setName(updatedMedicine.getName());
        }

        if (updatedMedicine.getBrand() != null) {
            existingMedicine.setBrand(updatedMedicine.getBrand());
        }

        if (updatedMedicine.getCategory() != null) {
            existingMedicine.setCategory(updatedMedicine.getCategory());
        }

        if (updatedMedicine.getDosageForm() != null) {
            existingMedicine.setDosageForm(updatedMedicine.getDosageForm());
        }

        if (updatedMedicine.getStrength() != null) {
            existingMedicine.setStrength(updatedMedicine.getStrength());
        }

        if (updatedMedicine.getUnitPrice() != null) {
            if (updatedMedicine.getUnitPrice().compareTo(java.math.BigDecimal.ZERO) < 0) {
                throw new RuntimeException("Unit price cannot be negative.");
            }

            existingMedicine.setUnitPrice(updatedMedicine.getUnitPrice());
        }

        if (updatedMedicine.getReorderLevel() != null) {
            existingMedicine.setReorderLevel(updatedMedicine.getReorderLevel());
        }

        if (updatedMedicine.getActive() != null) {
            existingMedicine.setActive(updatedMedicine.getActive());
        }

        return medicineRepository.save(existingMedicine);
    }

    public void deactivateMedicine(Long id) {
        Medicine medicine = getMedicineById(id);
        medicine.setActive(false);
        medicineRepository.save(medicine);
    }
}
