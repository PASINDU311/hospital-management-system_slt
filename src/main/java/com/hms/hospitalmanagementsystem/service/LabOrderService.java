
package com.hms.hospitalmanagementsystem.service;

import com.hms.hospitalmanagementsystem.entity.LabOrder;
import com.hms.hospitalmanagementsystem.repository.LabOrderRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.hms.hospitalmanagementsystem.controller.LabOrderTatResponse;

import java.util.List;

@Service
public class LabOrderService {

    private final LabOrderRepository labOrderRepository;

    public LabOrderService(LabOrderRepository labOrderRepository) {
        this.labOrderRepository = labOrderRepository;
    }

    public List<LabOrder> getAllLabOrders() {
        return labOrderRepository.findAll();
    }

    public LabOrder createLabOrder(LabOrder labOrder) {

        if (labOrderRepository.existsBySpecimen(labOrder.getSpecimen())) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.CONFLICT,
                    "Specimen ID already exists"
            );
        }

        labOrder.setStatus("Pending Collection");
        labOrder.setAction("Collect");

        return labOrderRepository.save(labOrder);
    }

    public LabOrder getLabOrderById(Long id) {
        return labOrderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Lab Order not found"));
    }

    public void deleteLabOrder(Long id) {

        LabOrder labOrder = getLabOrderById(id);

        labOrderRepository.delete(labOrder);
    }

    public LabOrder collectLabOrder(Long id) {
        LabOrder labOrder = labOrderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Lab order not found"));

        if (!"Pending Collection".equals(labOrder.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Lab order is not pending collection");
        }

        labOrder.setStatus("Collected");
        labOrder.setCollectedAt(java.time.LocalDateTime.now());
        labOrder.setAction("Process");

        return labOrderRepository.save(labOrder);
    }

    public LabOrder processLabOrder(Long id) {
        LabOrder labOrder = labOrderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Lab order not found"));

        if (!"Collected".equals(labOrder.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Lab order must be collected before processing");
        }

        labOrder.setStatus("In Analysis");
        labOrder.setProcessingStartedAt(java.time.LocalDateTime.now());
        labOrder.setAction("Sign-off");

        return labOrderRepository.save(labOrder);
    }

    public LabOrder enterLabResult(
            Long id,
            String result,
            String resultUnit,
            String referenceRange,
            String resultRemarks,
            String resultFlag
    ) {
        LabOrder labOrder = labOrderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Lab order not found"));

        if (!"In Analysis".equals(labOrder.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Lab order must be in analysis before entering results");
        }

        labOrder.setResult(result);
        labOrder.setResultFlag(resultFlag);
        labOrder.setResultUnit(resultUnit);
        labOrder.setReferenceRange(referenceRange);
        labOrder.setResultRemarks(resultRemarks);
        labOrder.setResultEnteredAt(java.time.LocalDateTime.now());
        labOrder.setStatus("Awaiting Sign-off");
        labOrder.setAction("Sign-off");

        return labOrderRepository.save(labOrder);
    }

    public LabOrder signOffLabResult(Long id, String reviewedBy) {
        LabOrder labOrder = labOrderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Lab order not found"));

        if (!"Awaiting Sign-off".equals(labOrder.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Lab result must be awaiting sign-off");
        }

        labOrder.setReviewedBy(reviewedBy);
        labOrder.setSignedOffAt(java.time.LocalDateTime.now());
        labOrder.setStatus("Completed");
        labOrder.setAction("Completed");

        return labOrderRepository.save(labOrder);
    }

    public LabOrder acknowledgeCriticalAlert(Long id, String acknowledgedBy) {

        LabOrder labOrder = labOrderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Lab order not found"));

        if (!"Critical".equals(labOrder.getResultFlag())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only critical laboratory results can be acknowledged");
        }

        if (labOrder.getCriticalAcknowledgedAt() != null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Critical alert has already been acknowledged");
        }

        if (acknowledgedBy == null || acknowledgedBy.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Acknowledged by name is required");
        }

        labOrder.setCriticalAcknowledgedBy(acknowledgedBy.trim());
        labOrder.setCriticalAcknowledgedAt(java.time.LocalDateTime.now());

        return labOrderRepository.save(labOrder);
    }

    public long calculateTotalTatMinutes(LabOrder labOrder) {
        if (labOrder.getCreatedAt() == null ||
                labOrder.getSignedOffAt() == null) {
            return 0;
        }

        return java.time.Duration.between(
                labOrder.getCreatedAt(),
                labOrder.getSignedOffAt()
        ).toMinutes();
    }

    public long calculateCollectionTatMinutes(LabOrder labOrder) {
        if (labOrder.getCollectedAt() == null ||
                labOrder.getProcessingStartedAt() == null) {
            return 0;
        }

        return java.time.Duration.between(
                labOrder.getCollectedAt(),
                labOrder.getProcessingStartedAt()
        ).toMinutes();
    }

    public long calculateSignOffTatMinutes(LabOrder labOrder) {
        if (labOrder.getResultEnteredAt() == null ||
                labOrder.getSignedOffAt() == null) {
            return 0;
        }

        return java.time.Duration.between(
                labOrder.getResultEnteredAt(),
                labOrder.getSignedOffAt()
        ).toMinutes();
    }

    public LabOrderTatResponse getLabOrderTat(Long id) {

        LabOrder labOrder = getLabOrderById(id);

        return new LabOrderTatResponse(
                labOrder.getId(),
                labOrder.getPatient(),
                labOrder.getSpecimen(),
                labOrder.getTest(),
                labOrder.getStatus(),
                labOrder.getCreatedAt(),
                labOrder.getCollectedAt(),
                labOrder.getProcessingStartedAt(),
                labOrder.getResultEnteredAt(),
                labOrder.getSignedOffAt(),
                calculateTotalTatMinutes(labOrder),
                calculateCollectionTatMinutes(labOrder),
                calculateSignOffTatMinutes(labOrder)
        );
    }
}
