package com.hms.hospitalmanagementsystem.service;

import com.hms.hospitalmanagementsystem.entity.LabQCLog;
import com.hms.hospitalmanagementsystem.repository.LabQCLogRepository;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class LabQCLogService {

    private final LabQCLogRepository labQCLogRepository;

    public LabQCLogService(LabQCLogRepository labQCLogRepository) {
        this.labQCLogRepository = labQCLogRepository;
    }

    public List<LabQCLog> getAllQCLogs() {
        return labQCLogRepository.findAll();
    }

    public LabQCLog createQCLog(LabQCLog qcLog) {
        qcLog.setAnalyzerName(qcLog.getAnalyzerName().trim());
        qcLog.setTestName(qcLog.getTestName().trim());
        qcLog.setControlLevel(qcLog.getControlLevel().trim());
        qcLog.setObservedValue(qcLog.getObservedValue().trim());
        qcLog.setPerformedBy(qcLog.getPerformedBy().trim());

        return labQCLogRepository.save(qcLog);
    }
}