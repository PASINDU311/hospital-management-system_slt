package com.hms.hospitalmanagementsystem.service;

import com.hms.hospitalmanagementsystem.entity.SystemUser;
import com.hms.hospitalmanagementsystem.repository.SystemUserRepository;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

@Service
public class SystemUserService {

    private final SystemUserRepository systemUserRepository;
    private final PasswordEncoder passwordEncoder;

    public SystemUserService(
            SystemUserRepository systemUserRepository,
            PasswordEncoder passwordEncoder) {
        this.systemUserRepository = systemUserRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public SystemUser createUser(SystemUser user) {
        if (systemUserRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));

        return systemUserRepository.save(user);
    }

    public List<SystemUser> getAllUsers() {
        return systemUserRepository.findAll();
    }

    public SystemUser getUserById(Long id) {
        return systemUserRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public SystemUser updateUser(Long id, SystemUser updatedUser) {
        SystemUser user = getUserById(id);

        user.setFullName(updatedUser.getFullName());
        user.setEmail(updatedUser.getEmail());
        user.setDepartment(updatedUser.getDepartment());
        user.setEmployeeId(updatedUser.getEmployeeId());
        user.setJobTitle(updatedUser.getJobTitle());
        user.setPhone(updatedUser.getPhone());
        user.setSetupMethod(updatedUser.getSetupMethod());
        user.setAssignedRole(updatedUser.getAssignedRole());
        user.setMfaMethod(updatedUser.getMfaMethod());
        user.setLastLogin(updatedUser.getLastLogin());
        user.setStatus(updatedUser.getStatus());

        if (updatedUser.getPassword() != null
                && !updatedUser.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(updatedUser.getPassword()));
        }

        return systemUserRepository.save(user);
    }

    public void deleteUser(Long id) {
        SystemUser user = getUserById(id);
        systemUserRepository.delete(user);
    }
}