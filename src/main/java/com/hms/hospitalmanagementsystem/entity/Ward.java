package com.hms.hospitalmanagementsystem.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "wards")
public class Ward {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(nullable = false)
    private Integer totalBeds;

    @Column(nullable = false, precision = 10, scale = 2)
    private java.math.BigDecimal dailyRate = java.math.BigDecimal.ZERO;

    @Column(nullable = false, precision = 10, scale = 2)
    private java.math.BigDecimal nursingDailyRate = java.math.BigDecimal.ZERO;

    public Ward() {
    }

    public Ward(String name, Integer totalBeds) {
        this.name = name;
        this.totalBeds = totalBeds;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Integer getTotalBeds() {
        return totalBeds;
    }

    public void setTotalBeds(Integer totalBeds) {
        this.totalBeds = totalBeds;
    }

    public java.math.BigDecimal getDailyRate() {
        return dailyRate;
    }

    public void setDailyRate(java.math.BigDecimal dailyRate) {
        this.dailyRate = dailyRate;
    }

    public java.math.BigDecimal getNursingDailyRate() {
        return nursingDailyRate;
    }

    public void setNursingDailyRate(java.math.BigDecimal nursingDailyRate) {
        this.nursingDailyRate = nursingDailyRate;
    }
}