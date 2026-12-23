package com.hms.hospitalmanagementsystem.repository;

import com.hms.hospitalmanagementsystem.entity.SystemUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SystemUserRepository extends JpaRepository<SystemUser, Long> {

    Optional<SystemUser> findByEmail(String email);

    boolean existsByEmail(String email);
}