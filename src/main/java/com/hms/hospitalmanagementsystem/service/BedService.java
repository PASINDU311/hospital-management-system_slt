package com.hms.hospitalmanagementsystem.service;

import com.hms.hospitalmanagementsystem.entity.Bed;
import com.hms.hospitalmanagementsystem.entity.Ward;
import com.hms.hospitalmanagementsystem.repository.BedRepository;
import com.hms.hospitalmanagementsystem.repository.WardRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BedService {

    private final BedRepository bedRepository;
    private final WardRepository wardRepository;

    public BedService(
            BedRepository bedRepository,
            WardRepository wardRepository) {
        this.bedRepository = bedRepository;
        this.wardRepository = wardRepository;
    }

    public List<Bed> getAllBeds() {
        return bedRepository.findAll();
    }

    public List<Bed> getBedsByWard(Long wardId) {
        if (!wardRepository.existsById(wardId)) {
            throw new RuntimeException("Ward not found");
        }

        return bedRepository.findByWardId(wardId);
    }

    public Bed createBed(Long wardId, Integer bedNumber) {

        Ward ward = wardRepository.findById(wardId)
                .orElseThrow(() ->
                        new RuntimeException("Ward not found"));

        if (bedNumber == null || bedNumber <= 0
                || bedNumber > ward.getTotalBeds()) {
            throw new RuntimeException("Invalid bed number");
        }

        if (bedRepository.existsByWardAndBedNumber(
                ward, bedNumber)) {
            throw new RuntimeException("Bed already exists");
        }

        return bedRepository.save(
                new Bed(bedNumber, ward));
    }

    public Bed updateBedStatus(Long bedId, String status) {

        Bed bed = bedRepository.findById(bedId)
                .orElseThrow(() ->
                        new RuntimeException("Bed not found"));

        if (!status.equals("AVAILABLE")
                && !status.equals("OCCUPIED")
                && !status.equals("CLEANING")
                && !status.equals("RESERVED")) {
            throw new RuntimeException("Invalid bed status");
        }

        bed.setStatus(status);

        return bedRepository.save(bed);
    }
}