package com.hms.hospitalmanagementsystem.dto;

import java.math.BigDecimal;

public class BillingBreakdown {

    private BigDecimal roomCharges;
    private BigDecimal nursingCharges;
    private BigDecimal pharmacyCharges;
    private BigDecimal totalAmount;

    public BillingBreakdown(
            BigDecimal roomCharges,
            BigDecimal nursingCharges,
            BigDecimal pharmacyCharges,
            BigDecimal totalAmount) {

        this.roomCharges = roomCharges;
        this.nursingCharges = nursingCharges;
        this.pharmacyCharges = pharmacyCharges;
        this.totalAmount = totalAmount;
    }

    public BigDecimal getRoomCharges() {
        return roomCharges;
    }

    public BigDecimal getNursingCharges() {
        return nursingCharges;
    }

    public BigDecimal getPharmacyCharges() {
        return pharmacyCharges;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }
}