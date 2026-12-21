package com.hms.hospitalmanagementsystem.service;

import com.hms.hospitalmanagementsystem.entity.Staff;
import com.hms.hospitalmanagementsystem.repository.StaffRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class StaffService {

    private final StaffRepository staffRepository;

    public StaffService(StaffRepository staffRepository) {
        this.staffRepository = staffRepository;
    }

    public Staff createStaff(Staff staff) {

        if (staffRepository.existsByEmail(staff.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        staff.setStatus("ACTIVE");

        return staffRepository.save(staff);
    }

    public List<Staff> getAllStaff() {
        return staffRepository.findAll();
    }

    public Staff getStaffById(Long id) {
        return staffRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Staff not found"));
    }

    @Transactional
    public Staff updateStaff(Long id, Staff updatedStaff) {

        Staff existingStaff = getStaffById(id);

        if (!existingStaff.getEmail().equals(updatedStaff.getEmail())
                && staffRepository.existsByEmail(updatedStaff.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        existingStaff.setFirstName(updatedStaff.getFirstName());
        existingStaff.setLastName(updatedStaff.getLastName());
        existingStaff.setEmail(updatedStaff.getEmail());
        existingStaff.setPhone(updatedStaff.getPhone());
        existingStaff.setGender(updatedStaff.getGender());
        existingStaff.setRole(updatedStaff.getRole());
        existingStaff.setDepartment(updatedStaff.getDepartment());
        existingStaff.setQualification(updatedStaff.getQualification());
        existingStaff.setExperience(updatedStaff.getExperience());
        existingStaff.setEmploymentType(updatedStaff.getEmploymentType());
        existingStaff.setStatus(updatedStaff.getStatus());
        existingStaff.setAddress(updatedStaff.getAddress());

        return staffRepository.save(existingStaff);
    }

    public void deleteStaff(Long id) {

        Staff staff = getStaffById(id);

        staffRepository.delete(staff);
    }
}