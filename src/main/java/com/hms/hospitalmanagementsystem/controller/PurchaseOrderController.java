package com.hms.hospitalmanagementsystem.controller;

import com.hms.hospitalmanagementsystem.entity.PurchaseOrder;
import com.hms.hospitalmanagementsystem.service.PurchaseOrderService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/purchase-orders")
@CrossOrigin(origins = "http://localhost:5173")
public class PurchaseOrderController {

    private final PurchaseOrderService purchaseOrderService;

    public PurchaseOrderController(PurchaseOrderService purchaseOrderService) {
        this.purchaseOrderService = purchaseOrderService;
    }

    @GetMapping
    public List<PurchaseOrder> getAllPurchaseOrders() {
        return purchaseOrderService.getAllPurchaseOrders();
    }

    @GetMapping("/{id}")
    public PurchaseOrder getPurchaseOrderById(@PathVariable Long id) {
        return purchaseOrderService.getPurchaseOrderById(id);
    }

    @GetMapping("/status/{status}")
    public List<PurchaseOrder> getPurchaseOrdersByStatus(
            @PathVariable String status) {
        return purchaseOrderService.getPurchaseOrdersByStatus(status);
    }

    @PostMapping
    public PurchaseOrder createPurchaseOrder(
            @RequestBody PurchaseOrder purchaseOrder) {
        return purchaseOrderService.createPurchaseOrder(purchaseOrder);
    }

    @PutMapping("/{id}/status")
    public PurchaseOrder updatePurchaseOrderStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        return purchaseOrderService.updatePurchaseOrderStatus(
                id,
                request.get("status")
        );
    }
}