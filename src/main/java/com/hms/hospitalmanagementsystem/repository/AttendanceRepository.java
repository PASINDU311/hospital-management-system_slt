package com.hms.hospital_management_system.repository;

import com.hms.hospital_management_system.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    List<Attendance> findByDate(LocalDate date);

    List<Attendance> findByStaffId(Long staffId);

    List<Attendance> findByDepartment(String department);
}