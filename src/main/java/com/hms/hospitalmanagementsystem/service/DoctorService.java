
package com.hms.hospitalmanagementsystem.service;

import com.hms.hospitalmanagementsystem.entity.Doctor;
import com.hms.hospitalmanagementsystem.repository.DoctorRepository;
import com.hms.hospitalmanagementsystem.entity.SystemUser;
import com.hms.hospitalmanagementsystem.repository.SystemUserRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final SystemUserRepository systemUserRepository;

    public DoctorService(
            DoctorRepository doctorRepository,
            SystemUserRepository systemUserRepository) {
        this.doctorRepository = doctorRepository;
        this.systemUserRepository = systemUserRepository;
    }

    public List<Doctor> getAllDoctors() {
        return doctorRepository.findAll();
    }

    public Doctor getDoctorById(Long id) {
        return doctorRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Doctor not found with ID: " + id));
    }
    

    @Transactional
    public Doctor createDoctor(Doctor doctor) {

        if (doctorRepository.existsByEmail(doctor.getEmail())) {
            throw new RuntimeException("Email already exists.");
        }

        if (doctorRepository.existsByLicenseNumber(doctor.getLicenseNumber())) {
            throw new RuntimeException("License number already exists.");
        }

        if (systemUserRepository.existsByEmail(doctor.getEmail())) {
            throw new RuntimeException(
                    "A system user already exists with this email."
            );
        }

        Doctor savedDoctor = doctorRepository.save(doctor);

        // Automatically create System User
        SystemUser systemUser = new SystemUser();

        systemUser.setFullName(
                doctor.getFirstName() + " " + doctor.getLastName()
        );
        systemUser.setEmail(doctor.getEmail());
        systemUser.setDepartment(doctor.getDepartment());
        systemUser.setPhone(doctor.getPhone());
        systemUser.setJobTitle(doctor.getSpecialization());
        systemUser.setAssignedRole("Doctor");
        systemUser.setStatus("Active");
        systemUser.setMfaMethod("Pending Setup");

        systemUserRepository.save(systemUser);

        return savedDoctor;
    }


    @Transactional
    public Doctor updateDoctor(Long id, Doctor updatedDoctor) {

        Doctor existingDoctor = getDoctorById(id);

        doctorRepository.findByEmail(updatedDoctor.getEmail())
                .ifPresent(doctor -> {
                    if (!doctor.getId().equals(id)) {
                        throw new RuntimeException("Email already exists.");
                    }
                });

        doctorRepository.findByLicenseNumber(updatedDoctor.getLicenseNumber())
                .ifPresent(doctor -> {
                    if (!doctor.getId().equals(id)) {
                        throw new RuntimeException("License number already exists.");
                    }
                });

        existingDoctor.setFirstName(updatedDoctor.getFirstName());
        existingDoctor.setLastName(updatedDoctor.getLastName());
        String oldEmail = existingDoctor.getEmail();
        existingDoctor.setEmail(updatedDoctor.getEmail());
        existingDoctor.setPhone(updatedDoctor.getPhone());
        existingDoctor.setGender(updatedDoctor.getGender());
        existingDoctor.setDateOfBirth(updatedDoctor.getDateOfBirth());
        existingDoctor.setSpecialization(updatedDoctor.getSpecialization());
        existingDoctor.setDepartment(updatedDoctor.getDepartment());
        existingDoctor.setQualification(updatedDoctor.getQualification());
        existingDoctor.setExperience(updatedDoctor.getExperience());
        existingDoctor.setLicenseNumber(updatedDoctor.getLicenseNumber());
        existingDoctor.setConsultationFee(updatedDoctor.getConsultationFee());
        existingDoctor.setAddress(updatedDoctor.getAddress());

        SystemUser systemUser = systemUserRepository
                .findByEmail(oldEmail)
                .orElse(null);

        if (systemUser != null) {
            systemUser.setFullName(
                    existingDoctor.getFirstName() + " " + existingDoctor.getLastName()
            );
            systemUser.setEmail(existingDoctor.getEmail());
            systemUser.setDepartment(existingDoctor.getDepartment());
            systemUser.setPhone(existingDoctor.getPhone());
            systemUser.setJobTitle(existingDoctor.getSpecialization());

            systemUserRepository.save(systemUser);
        }

        return doctorRepository.save(existingDoctor);
    }

    @Transactional
    public void deleteDoctor(Long id) {
        Doctor doctor = getDoctorById(id);

        systemUserRepository.findByEmail(doctor.getEmail())
                .ifPresent(systemUserRepository::delete);

        doctorRepository.delete(doctor);
    }
}
