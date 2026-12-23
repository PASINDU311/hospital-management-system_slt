
package com.hms.hospitalmanagementsystem.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "lab_orders")
public class LabOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String patient;

    @Column(nullable = false)
    private String mrn;

    @Column(nullable = false, unique = true)
    private String specimen;

    @Column(nullable = false)
    private String test;

    @Column(nullable = false)
    private String division;

    @Column(nullable = false)
    private String priority;

    @Column(nullable = false)
    private String doctor;

    @Column(nullable = false)
    private String status = "Pending Collection";

    private String action = "Collect";

    private LocalDateTime createdAt;
    private LocalDateTime collectedAt;
    private LocalDateTime processingStartedAt;
    private String result;
    private String resultUnit;
    private String referenceRange;
    private String resultRemarks;
    private String resultFlag = "Unclassified";
    private String criticalAcknowledgedBy;
    private java.time.LocalDateTime criticalAcknowledgedAt;
    private String reviewedBy;
    private LocalDateTime resultEnteredAt;
    private LocalDateTime signedOffAt;

    public LabOrder() {
    }

    @PrePersist
    public void prePersist() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public String getPatient() {
        return patient;
    }

    public void setPatient(String patient) {
        this.patient = patient;
    }

    public String getMrn() {
        return mrn;
    }

    public void setMrn(String mrn) {
        this.mrn = mrn;
    }

    public String getSpecimen() {
        return specimen;
    }

    public void setSpecimen(String specimen) {
        this.specimen = specimen;
    }

    public String getTest() {
        return test;
    }

    public void setTest(String test) {
        this.test = test;
    }

    public String getDivision() {
        return division;
    }

    public void setDivision(String division) {
        this.division = division;
    }

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public String getDoctor() {
        return doctor;
    }

    public void setDoctor(String doctor) {
        this.doctor = doctor;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getCollectedAt() {
        return collectedAt;
    }

    public void setCollectedAt(LocalDateTime collectedAt) {
        this.collectedAt = collectedAt;
    }

    public LocalDateTime getProcessingStartedAt() {
        return processingStartedAt;
    }

    public void setProcessingStartedAt(LocalDateTime processingStartedAt) {
        this.processingStartedAt = processingStartedAt;
    }

    public String getResultFlag() {
        return resultFlag;
    }

    public void setResultFlag(String resultFlag) {
        this.resultFlag = resultFlag;
    }

    public String getResult() {
        return result;
    }

    public void setResult(String result) {
        this.result = result;
    }

    public String getResultUnit() {
        return resultUnit;
    }

    public void setResultUnit(String resultUnit) {
        this.resultUnit = resultUnit;
    }

    public String getReferenceRange() {
        return referenceRange;
    }

    public void setReferenceRange(String referenceRange) {
        this.referenceRange = referenceRange;
    }

    public String getResultRemarks() {
        return resultRemarks;
    }

    public void setResultRemarks(String resultRemarks) {
        this.resultRemarks = resultRemarks;
    }

    public String getReviewedBy() {
        return reviewedBy;
    }

    public void setReviewedBy(String reviewedBy) {
        this.reviewedBy = reviewedBy;
    }

    public LocalDateTime getResultEnteredAt() {
        return resultEnteredAt;
    }

    public void setResultEnteredAt(LocalDateTime resultEnteredAt) {
        this.resultEnteredAt = resultEnteredAt;
    }

    public LocalDateTime getSignedOffAt() {
        return signedOffAt;
    }

    public void setSignedOffAt(LocalDateTime signedOffAt) {
        this.signedOffAt = signedOffAt;
    }

    public String getCriticalAcknowledgedBy() {
        return criticalAcknowledgedBy;
    }

    public void setCriticalAcknowledgedBy(String criticalAcknowledgedBy) {
        this.criticalAcknowledgedBy = criticalAcknowledgedBy;
    }

    public java.time.LocalDateTime getCriticalAcknowledgedAt() {
        return criticalAcknowledgedAt;
    }

    public void setCriticalAcknowledgedAt(java.time.LocalDateTime criticalAcknowledgedAt) {
        this.criticalAcknowledgedAt = criticalAcknowledgedAt;
    }
}
