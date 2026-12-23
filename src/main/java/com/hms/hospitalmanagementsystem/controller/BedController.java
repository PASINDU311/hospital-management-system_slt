package com.hms.hospitalmanagementsystem.controller;

import com.hms.hospitalmanagementsystem.entity.Bed;
import com.hms.hospitalmanagementsystem.service.BedService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/beds")
@CrossOrigin(origins = "http://localhost:5173")
public class BedController {

    private final BedService bedService;

    public BedController(BedService bedService) {
        this.bedService = bedService;
    }

    @GetMapping
    public List<Bed> getAllBeds() {
        return bedService.getAllBeds();
    }

    @GetMapping("/ward/{wardId}")
    public List<Bed> getBedsByWard(
            @PathVariable Long wardId) {
        return bedService.getBedsByWard(wardId);
    }

    @PostMapping
    public Bed createBed(@RequestParam Long wardId,
                         @RequestParam Integer bedNumber) {
        return bedService.createBed(wardId, bedNumber);
    }

    @PutMapping("/{bedId}/status")
    public Bed updateBedStatus(
            @PathVariable Long bedId,
            @RequestParam String status) {

        return bedService.updateBedStatus(bedId, status);
    }
}