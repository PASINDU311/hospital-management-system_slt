package com.hms.hospitalmanagementsystem.repository;

import com.hms.hospitalmanagementsystem.entity.Bed;
import com.hms.hospitalmanagementsystem.entity.Ward;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BedRepository extends JpaRepository<Bed, Long> {

    List<Bed> findByWardId(Long wardId);

    boolean existsByWardAndBedNumber(Ward ward, Integer bedNumber);

    long countByWardId(Long wardId);

    long countByWardIdAndStatus(Long wardId, String status);
}