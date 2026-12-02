package com.hms.hospitalmanagementsystem.controller;

import com.hms.hospitalmanagementsystem.entity.MedicineDispensing;
import com.hms.hospitalmanagementsystem.service.MedicineDispensingService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/medicine-dispensings")
@CrossOrigin(origins = "http://localhost:5173")
public class MedicineDispensingController {

    private final MedicineDispensingService dispensingService;

    public MedicineDispensingController(
            MedicineDispensingService dispensingService) {
        this.dispensingService = dispensingService;
    }

    @PostMapping
    public ResponseEntity<MedicineDispensing> dispenseMedicine(
            @RequestBody MedicineDispensing dispensing) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(dispensingService.dispenseMedicine(dispensing));
    }

    @GetMapping
    public ResponseEntity<List<MedicineDispensing>> getAllDispensings() {
        return ResponseEntity.ok(
                dispensingService.getAllDispensings()
        );
    }
}