package com.hms.hospitalmanagementsystem.entity;

import jakarta.persistence.*;

@Entity
@Table(
    name = "beds",
    uniqueConstraints = {
        @UniqueConstraint(
            columnNames = {"ward_id", "bed_number"}
        )
    }
)
public class Bed {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "bed_number", nullable = false)
    private Integer bedNumber;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "ward_id", nullable = false)
    private Ward ward;

    @Column(nullable = false)
    private String status = "AVAILABLE";

    public Bed() {
    }

    public Bed(Integer bedNumber, Ward ward) {
        this.bedNumber = bedNumber;
        this.ward = ward;
        this.status = "AVAILABLE";
    }

    public Long getId() {
        return id;
    }

    public Integer getBedNumber() {
        return bedNumber;
    }

    public void setBedNumber(Integer bedNumber) {
        this.bedNumber = bedNumber;
    }

    public Ward getWard() {
        return ward;
    }

    public void setWard(Ward ward) {
        this.ward = ward;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}