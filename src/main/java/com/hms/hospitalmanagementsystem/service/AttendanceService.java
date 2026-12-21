package com.hms.hospital_management_system.service;

import com.hms.hospital_management_system.entity.Attendance;
import com.hms.hospital_management_system.repository.AttendanceRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;

    public AttendanceService(AttendanceRepository attendanceRepository) {
        this.attendanceRepository = attendanceRepository;
    }

    public Attendance createAttendance(Attendance attendance) {
        return attendanceRepository.save(attendance);
    }

    public List<Attendance> getAllAttendance() {
        return attendanceRepository.findAll();
    }

    public Attendance getAttendanceById(Long id) {
        return attendanceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Attendance not found with id: " + id));
    }

    public Attendance updateAttendance(Long id, Attendance updatedAttendance) {
        Attendance attendance = getAttendanceById(id);

        attendance.setStaffId(updatedAttendance.getStaffId());
        attendance.setStaffName(updatedAttendance.getStaffName());
        attendance.setDepartment(updatedAttendance.getDepartment());
        attendance.setDate(updatedAttendance.getDate());
        attendance.setCheckIn(updatedAttendance.getCheckIn());
        attendance.setCheckOut(updatedAttendance.getCheckOut());
        attendance.setStatus(updatedAttendance.getStatus());

        return attendanceRepository.save(attendance);
    }

    public void deleteAttendance(Long id) {
        Attendance attendance = getAttendanceById(id);
        attendanceRepository.delete(attendance);
    }
}