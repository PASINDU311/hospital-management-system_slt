package com.hms.hospitalmanagementsystem.repository;

import com.hms.hospitalmanagementsystem.entity.LabQCLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LabQCLogRepository extends JpaRepository<LabQCLog, Long> {
}