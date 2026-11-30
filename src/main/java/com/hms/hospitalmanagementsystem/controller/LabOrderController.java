
package com.hms.hospitalmanagementsystem.controller;

import com.hms.hospitalmanagementsystem.entity.LabOrder;
import com.hms.hospitalmanagementsystem.service.LabOrderService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/lab-orders")
@CrossOrigin(origins = "http://localhost:5173")
public class LabOrderController {

    private final LabOrderService labOrderService;

    public LabOrderController(LabOrderService labOrderService) {
        this.labOrderService = labOrderService;
    }

    @GetMapping
    public List<LabOrder> getAllLabOrders() {
        return labOrderService.getAllLabOrders();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LabOrder createLabOrder(@RequestBody LabOrder labOrder) {
        return labOrderService.createLabOrder(labOrder);
    }

    @GetMapping("/{id}")
    public LabOrder getLabOrderById(@PathVariable Long id) {
        return labOrderService.getLabOrderById(id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteLabOrder(@PathVariable Long id) {
        labOrderService.deleteLabOrder(id);
    }
}
