
package com.hms.hospitalmanagementsystem.controller;

import com.hms.hospitalmanagementsystem.entity.Medicine;
import com.hms.hospitalmanagementsystem.service.MedicineService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/medicines")
@CrossOrigin(origins = "http://localhost:5173")
public class MedicineController {

    private final MedicineService medicineService;

    public MedicineController(MedicineService medicineService) {
        this.medicineService = medicineService;
    }

    @GetMapping
    public ResponseEntity<List<Medicine>> getAllMedicines() {
        return ResponseEntity.ok(
                medicineService.getAllMedicines()
        );
    }

    @GetMapping("/active")
    public ResponseEntity<List<Medicine>> getActiveMedicines() {
        return ResponseEntity.ok(
                medicineService.getActiveMedicines()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<Medicine> getMedicineById(
            @PathVariable Long id) {
        return ResponseEntity.ok(
                medicineService.getMedicineById(id)
        );
    }

    @PostMapping
    public ResponseEntity<Medicine> createMedicine(
            @RequestBody Medicine medicine) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(medicineService.createMedicine(medicine));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Medicine> updateMedicine(
            @PathVariable Long id,
            @RequestBody Medicine medicine) {
        return ResponseEntity.ok(
                medicineService.updateMedicine(id, medicine)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deactivateMedicine(
            @PathVariable Long id) {
        medicineService.deactivateMedicine(id);
        return ResponseEntity.ok("Medicine deactivated successfully.");
    }
}
