package com.hms.hospitalmanagementsystem.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "system_users")
@Data
public class SystemUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false, unique = true)
    private String email;

    private String department;

    private String employeeId;

    private String jobTitle;

    private String phone;

    private String setupMethod;

    private String assignedRole;

    private String mfaMethod;

    private String lastLogin;

    private String status = "Active";
}