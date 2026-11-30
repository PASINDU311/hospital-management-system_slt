
package com.hms.hospitalmanagementsystem.service;

import com.hms.hospitalmanagementsystem.entity.LabOrder;
import com.hms.hospitalmanagementsystem.repository.LabOrderRepository;
import org.springframework.stereotype.Service;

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
}
