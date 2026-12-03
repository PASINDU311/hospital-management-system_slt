package com.hms.hospitalmanagementsystem.repository;

import com.hms.hospitalmanagementsystem.entity.PurchaseOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder, Long> {

    List<PurchaseOrder> findAllByOrderByOrderDateDesc();

    List<PurchaseOrder> findByStatus(String status);

    boolean existsByPoNumber(String poNumber);
}