package com.hms.hospitalmanagementsystem.controller;

import com.hms.hospitalmanagementsystem.entity.Ward;
import com.hms.hospitalmanagementsystem.service.WardService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wards")
@CrossOrigin(origins = "http://localhost:5173")
public class WardController {

    private final WardService wardService;

    public WardController(WardService wardService) {
        this.wardService = wardService;
    }

    @GetMapping
    public List<Ward> getAllWards() {
        return wardService.getAllWards();
    }

    @GetMapping("/{id}")
    public Ward getWardById(@PathVariable Long id) {
        return wardService.getWardById(id);
    }

    @PostMapping
    public Ward createWard(@RequestBody Ward ward) {
        return wardService.createWard(ward);
    }

    @PutMapping("/{id}/daily-rate")
    public Ward updateDailyRate(
            @PathVariable Long id,
            @RequestBody java.math.BigDecimal dailyRate) {

        return wardService.updateDailyRate(id, dailyRate);
    }

    @PutMapping("/{id}/nursing-daily-rate")
    public Ward updateNursingDailyRate(
            @PathVariable Long id,
            @RequestBody java.math.BigDecimal nursingDailyRate) {

        return wardService.updateNursingDailyRate(id, nursingDailyRate);
    }
}