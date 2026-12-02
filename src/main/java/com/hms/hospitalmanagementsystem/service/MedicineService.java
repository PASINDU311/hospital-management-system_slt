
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

        existingMedicine.setName(updatedMedicine.getName());
        existingMedicine.setBrand(updatedMedicine.getBrand());
        existingMedicine.setCategory(updatedMedicine.getCategory());
        existingMedicine.setDosageForm(updatedMedicine.getDosageForm());
        existingMedicine.setStrength(updatedMedicine.getStrength());
        existingMedicine.setReorderLevel(updatedMedicine.getReorderLevel());

        return medicineRepository.save(existingMedicine);
    }

    public void deactivateMedicine(Long id) {
        Medicine medicine = getMedicineById(id);
        medicine.setActive(false);
        medicineRepository.save(medicine);
    }
}
