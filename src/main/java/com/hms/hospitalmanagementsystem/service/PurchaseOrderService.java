package com.hms.hospitalmanagementsystem.service;

import com.hms.hospitalmanagementsystem.entity.PurchaseOrder;
import com.hms.hospitalmanagementsystem.repository.PurchaseOrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PurchaseOrderService {

    private final PurchaseOrderRepository purchaseOrderRepository;

    public PurchaseOrderService(PurchaseOrderRepository purchaseOrderRepository) {
        this.purchaseOrderRepository = purchaseOrderRepository;
    }

    public List<PurchaseOrder> getAllPurchaseOrders() {
        return purchaseOrderRepository.findAllByOrderByOrderDateDesc();
    }

    public List<PurchaseOrder> getPurchaseOrdersByStatus(String status) {
        return purchaseOrderRepository.findByStatus(status);
    }

    public PurchaseOrder getPurchaseOrderById(Long id) {
        return purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Purchase Order not found"));
    }

    @Transactional
    public PurchaseOrder createPurchaseOrder(PurchaseOrder purchaseOrder) {
        if (purchaseOrderRepository.existsByPoNumber(purchaseOrder.getPoNumber())) {
            throw new RuntimeException("Purchase Order number already exists");
        }

        if (purchaseOrder.getOrderQuantity() == null ||
                purchaseOrder.getOrderQuantity() <= 0) {
            throw new RuntimeException("Order quantity must be greater than zero");
        }

        if (purchaseOrder.getUnitCost() == null ||
                purchaseOrder.getUnitCost().signum() < 0) {
            throw new RuntimeException("Unit cost cannot be negative");
        }

        return purchaseOrderRepository.save(purchaseOrder);
    }

    @Transactional
    public PurchaseOrder updatePurchaseOrderStatus(Long id, String status) {
        PurchaseOrder purchaseOrder = getPurchaseOrderById(id);

        purchaseOrder.setStatus(status);

        return purchaseOrderRepository.save(purchaseOrder);
    }
}