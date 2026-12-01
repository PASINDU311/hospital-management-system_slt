package com.hms.hospitalmanagementsystem.controller;

import com.hms.hospitalmanagementsystem.entity.LabQCLog;
import com.hms.hospitalmanagementsystem.service.LabQCLogService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/lab-qc-logs")
@CrossOrigin(origins = "http://localhost:5173")
public class LabQCLogController {

    private final LabQCLogService labQCLogService;

    public LabQCLogController(LabQCLogService labQCLogService) {
        this.labQCLogService = labQCLogService;
    }

    @GetMapping
    public List<LabQCLog> getAllQCLogs() {
        return labQCLogService.getAllQCLogs();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LabQCLog createQCLog(@RequestBody LabQCLog qcLog) {
        return labQCLogService.createQCLog(qcLog);
    }
}