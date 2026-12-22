package com.hms.hospitalmanagementsystem.controller;

import com.hms.hospitalmanagementsystem.entity.SystemUser;
import com.hms.hospitalmanagementsystem.service.SystemUserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/system-users")
@CrossOrigin(origins = "http://localhost:5173")
public class SystemUserController {

    private final SystemUserService systemUserService;

    public SystemUserController(SystemUserService systemUserService) {
        this.systemUserService = systemUserService;
    }

    @PostMapping
    public ResponseEntity<SystemUser> createUser(@RequestBody SystemUser user) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(systemUserService.createUser(user));
    }

    @GetMapping
    public ResponseEntity<List<SystemUser>> getAllUsers() {
        return ResponseEntity.ok(systemUserService.getAllUsers());
    }

    @GetMapping("/{id}")
    public ResponseEntity<SystemUser> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(systemUserService.getUserById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SystemUser> updateUser(
            @PathVariable Long id,
            @RequestBody SystemUser user) {
        return ResponseEntity.ok(systemUserService.updateUser(id, user));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        systemUserService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }
}