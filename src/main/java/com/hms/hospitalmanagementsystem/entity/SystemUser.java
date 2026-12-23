package com.hms.hospitalmanagementsystem.entity;

import jakarta.persistence.*;
import lombok.Data;
import com.fasterxml.jackson.annotation.JsonProperty;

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

    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    @Column(nullable = false)
    private String password;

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