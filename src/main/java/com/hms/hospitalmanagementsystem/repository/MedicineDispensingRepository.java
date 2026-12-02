package com.hms.hospitalmanagementsystem.repository;

import com.hms.hospitalmanagementsystem.entity.MedicineDispensing;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MedicineDispensingRepository
        extends JpaRepository<MedicineDispensing, Long> {
}