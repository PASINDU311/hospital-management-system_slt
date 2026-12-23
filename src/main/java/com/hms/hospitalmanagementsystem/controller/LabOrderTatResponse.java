package com.hms.hospitalmanagementsystem.controller;

import java.time.LocalDateTime;

public class LabOrderTatResponse {

    private Long labOrderId;
    private String patient;
    private String specimen;
    private String test;
    private String status;

    private LocalDateTime createdAt;
    private LocalDateTime collectedAt;
    private LocalDateTime processingStartedAt;
    private LocalDateTime resultEnteredAt;
    private LocalDateTime signedOffAt;

    private long totalTatMinutes;
    private long collectionTatMinutes;
    private long signOffTatMinutes;

    public LabOrderTatResponse(
            Long labOrderId,
            String patient,
            String specimen,
            String test,
            String status,
            LocalDateTime createdAt,
            LocalDateTime collectedAt,
            LocalDateTime processingStartedAt,
            LocalDateTime resultEnteredAt,
            LocalDateTime signedOffAt,
            long totalTatMinutes,
            long collectionTatMinutes,
            long signOffTatMinutes
    ) {
        this.labOrderId = labOrderId;
        this.patient = patient;
        this.specimen = specimen;
        this.test = test;
        this.status = status;
        this.createdAt = createdAt;
        this.collectedAt = collectedAt;
        this.processingStartedAt = processingStartedAt;
        this.resultEnteredAt = resultEnteredAt;
        this.signedOffAt = signedOffAt;
        this.totalTatMinutes = totalTatMinutes;
        this.collectionTatMinutes = collectionTatMinutes;
        this.signOffTatMinutes = signOffTatMinutes;
    }

    public Long getLabOrderId() { return labOrderId; }
    public String getPatient() { return patient; }
    public String getSpecimen() { return specimen; }
    public String getTest() { return test; }
    public String getStatus() { return status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getCollectedAt() { return collectedAt; }
    public LocalDateTime getProcessingStartedAt() { return processingStartedAt; }
    public LocalDateTime getResultEnteredAt() { return resultEnteredAt; }
    public LocalDateTime getSignedOffAt() { return signedOffAt; }
    public long getTotalTatMinutes() { return totalTatMinutes; }
    public long getCollectionTatMinutes() { return collectionTatMinutes; }
    public long getSignOffTatMinutes() { return signOffTatMinutes; }
}