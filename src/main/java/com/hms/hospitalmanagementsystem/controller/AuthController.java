package com.hms.hospitalmanagementsystem.controller;

import com.hms.hospitalmanagementsystem.dto.LoginRequest;
import com.hms.hospitalmanagementsystem.dto.LoginResponse;
import com.hms.hospitalmanagementsystem.entity.SystemUser;
import com.hms.hospitalmanagementsystem.repository.SystemUserRepository;
import com.hms.hospitalmanagementsystem.service.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final SystemUserRepository systemUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(
            SystemUserRepository systemUserRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.systemUserRepository = systemUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {

        SystemUser user = systemUserRepository.findByEmail(request.getEmail())
                .orElse(null);

        if (user == null
                || !passwordEncoder.matches(request.getPassword(), user.getPassword())
                || !"Active".equalsIgnoreCase(user.getStatus())) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Invalid email or password");
        }

        String token = jwtService.generateToken(
                user.getEmail(),
                user.getAssignedRole()
        );

        LoginResponse response = new LoginResponse(
                token,
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getAssignedRole(),
                user.getDepartment()
        );

        return ResponseEntity.ok(response);
    }
}