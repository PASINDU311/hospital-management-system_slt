package com.hms.hospitalmanagementsystem.controller;

import com.hms.hospitalmanagementsystem.entity.AuditLog;
import com.hms.hospitalmanagementsystem.service.AuditLogService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/audit-logs")
@CrossOrigin(origins = "http://localhost:5173")
public class AuditLogController {

    private final AuditLogService auditLogService;

    public AuditLogController(AuditLogService auditLogService) {
        this.auditLogService = auditLogService;
    }

    @PostMapping
    public AuditLog createLog(@RequestBody AuditLog auditLog) {
        return auditLogService.createLog(auditLog);
    }

    @GetMapping
    public List<AuditLog> getAllLogs() {
        return auditLogService.getAllLogs();
    }
}