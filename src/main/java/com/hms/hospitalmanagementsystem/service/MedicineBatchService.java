
package com.hms.hospitalmanagementsystem.service;

import com.hms.hospitalmanagementsystem.entity.Medicine;
import com.hms.hospitalmanagementsystem.entity.MedicineBatch;
import com.hms.hospitalmanagementsystem.repository.MedicineBatchRepository;
import com.hms.hospitalmanagementsystem.repository.MedicineRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class MedicineBatchService {

    private final MedicineBatchRepository batchRepository;
    private final MedicineRepository medicineRepository;

    public MedicineBatchService(
            MedicineBatchRepository batchRepository,
            MedicineRepository medicineRepository) {
        this.batchRepository = batchRepository;
        this.medicineRepository = medicineRepository;
    }

    public List<MedicineBatch> getAllBatches() {
        return batchRepository.findAll();
    }

    public List<MedicineBatch> getBatchesByMedicine(Long medicineId) {
        return batchRepository.findByMedicineId(medicineId);
    }

    public MedicineBatch getBatchById(Long id) {
        return batchRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Medicine batch not found: " + id));
    }

    public MedicineBatch receiveStock(MedicineBatch batch) {

        if (batch.getMedicine() == null ||
                batch.getMedicine().getId() == null) {
            throw new RuntimeException("Medicine is required.");
        }

        if (batch.getBatchNumber() == null ||
                batch.getBatchNumber().isBlank()) {
            throw new RuntimeException("Batch number is required.");
        }

        if (batch.getSupplierName() == null ||
                batch.getSupplierName().isBlank()) {
            throw new RuntimeException("Supplier name is required.");
        }

        if (batch.getReceivedQuantity() == null ||
                batch.getReceivedQuantity() <= 0) {
            throw new RuntimeException("Received quantity must be greater than zero.");
        }

        if (batch.getUnitCost() == null ||
                batch.getUnitCost().compareTo(BigDecimal.ZERO) < 0) {
            throw new RuntimeException("Unit cost cannot be negative.");
        }

        if (batch.getExpiryDate() == null ||
                !batch.getExpiryDate().isAfter(LocalDate.now())) {
            throw new RuntimeException("Expiry date must be in the future.");
        }

        Long medicineId = batch.getMedicine().getId();

        Medicine medicine = medicineRepository.findById(medicineId)
                .orElseThrow(() ->
                        new RuntimeException("Medicine not found: " + medicineId));

        if (!Boolean.TRUE.equals(medicine.getActive())) {
            throw new RuntimeException("Cannot receive stock for an inactive medicine.");
        }

        if (batchRepository.existsByMedicineIdAndBatchNumber(
                medicineId, batch.getBatchNumber().trim())) {
            throw new RuntimeException("Batch number already exists for this medicine.");
        }

        batch.setMedicine(medicine);
        batch.setBatchNumber(batch.getBatchNumber().trim());
        batch.setSupplierName(batch.getSupplierName().trim());
        batch.setAvailableQuantity(batch.getReceivedQuantity());

        return batchRepository.save(batch);
    }

    public List<MedicineBatch> getExpiringBatches() {
        LocalDate today = LocalDate.now();

        return batchRepository.findByExpiryDateBetweenAndAvailableQuantityGreaterThanEqual(
                today,
                today.plusDays(30),
                1
        );
    }

    public List<MedicineBatch> getExpiredBatches() {
        return batchRepository.findByExpiryDateBeforeAndAvailableQuantityGreaterThan(
                LocalDate.now(),
                0
        );
    }

    public List<MedicineBatch> getOutOfStockBatches() {
        return batchRepository.findByAvailableQuantityLessThanEqual(0);
    }

    public List<MedicineBatch> getLowStockBatches() {
        return batchRepository.findLowStockBatches();
    }


    @Transactional
    public MedicineBatch reduceStock(Long batchId, Integer quantity) {

        if (quantity == null || quantity <= 0) {
            throw new RuntimeException("Quantity must be greater than zero.");
        }

        MedicineBatch batch = getBatchById(batchId);

        if (batch.getAvailableQuantity() < quantity) {
            throw new RuntimeException("Insufficient stock available.");
        }

        batch.setAvailableQuantity(
                batch.getAvailableQuantity() - quantity
        );

        return batchRepository.save(batch);
    }

    @Transactional
    public void dispenseMedicine(Long medicineId, Integer quantity) {

        if (quantity == null || quantity <= 0) {
            throw new RuntimeException("Dispense quantity must be greater than zero.");
        }

        List<MedicineBatch> batches =
                batchRepository
                        .findByMedicineIdAndAvailableQuantityGreaterThanAndExpiryDateAfterOrderByExpiryDateAsc(
                                medicineId,
                                0,
                                LocalDate.now()
                        );

        int totalAvailable = batches.stream()
                .mapToInt(MedicineBatch::getAvailableQuantity)
                .sum();

        if (totalAvailable < quantity) {
            throw new RuntimeException("Insufficient stock available.");
        }

        int remainingQuantity = quantity;

        for (MedicineBatch batch : batches) {

            if (remainingQuantity <= 0) {
                break;
            }

            int quantityToDispense = Math.min(
                    batch.getAvailableQuantity(),
                    remainingQuantity
            );

            batch.setAvailableQuantity(
                    batch.getAvailableQuantity() - quantityToDispense
            );

            remainingQuantity -= quantityToDispense;
        }

        batchRepository.saveAll(batches);
    }

}
