package com.hms.hospitalmanagementsystem.service;

import com.hms.hospitalmanagementsystem.entity.Ward;
import com.hms.hospitalmanagementsystem.repository.WardRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class WardService {

    private final WardRepository wardRepository;

    public WardService(WardRepository wardRepository) {
        this.wardRepository = wardRepository;
    }

    public List<Ward> getAllWards() {
        return wardRepository.findAll();
    }

    public Ward getWardById(Long id) {
        return wardRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ward not found"));
    }

    public Ward createWard(Ward ward) {
        if (ward.getName() == null || ward.getName().isBlank()) {
            throw new RuntimeException("Ward name is required");
        }

        if (ward.getTotalBeds() == null || ward.getTotalBeds() <= 0) {
            throw new RuntimeException("Total beds must be greater than zero");
        }

        if (wardRepository.existsByNameIgnoreCase(ward.getName())) {
            throw new RuntimeException("Ward already exists");
        }

        return wardRepository.save(ward);
    }
}