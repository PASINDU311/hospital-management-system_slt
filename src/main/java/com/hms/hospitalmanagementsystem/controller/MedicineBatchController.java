
package com.hms.hospitalmanagementsystem.controller;

import com.hms.hospitalmanagementsystem.entity.MedicineBatch;
import com.hms.hospitalmanagementsystem.service.MedicineBatchService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/medicine-batches")
@CrossOrigin(origins = "http://localhost:5173")
public class MedicineBatchController {

    private final MedicineBatchService batchService;

    public MedicineBatchController(MedicineBatchService batchService) {
        this.batchService = batchService;
    }

    @GetMapping
    public ResponseEntity<List<MedicineBatch>> getAllBatches() {
        return ResponseEntity.ok(batchService.getAllBatches());
    }

    @GetMapping("/{id}")
    public ResponseEntity<MedicineBatch> getBatchById(
            @PathVariable Long id) {
        return ResponseEntity.ok(batchService.getBatchById(id));
    }

    @GetMapping("/medicine/{medicineId}")
    public ResponseEntity<List<MedicineBatch>> getBatchesByMedicine(
            @PathVariable Long medicineId) {
        return ResponseEntity.ok(
                batchService.getBatchesByMedicine(medicineId));
    }

    @GetMapping("/expiring")
    public ResponseEntity<List<MedicineBatch>> getExpiringBatches() {
        return ResponseEntity.ok(batchService.getExpiringBatches());
    }

    @GetMapping("/expired")
    public ResponseEntity<List<MedicineBatch>> getExpiredBatches() {
        return ResponseEntity.ok(batchService.getExpiredBatches());
    }

    @GetMapping("/out-of-stock")
    public ResponseEntity<List<MedicineBatch>> getOutOfStockBatches() {
        return ResponseEntity.ok(batchService.getOutOfStockBatches());
    }

    @GetMapping("/low-stock")
    public ResponseEntity<List<MedicineBatch>> getLowStockBatches() {
        return ResponseEntity.ok(
                batchService.getLowStockBatches()
        );
    }


    @PutMapping("/{id}/reduce-stock")
    public ResponseEntity<MedicineBatch> reduceStock(
            @PathVariable Long id,
            @RequestBody StockReductionRequest request) {

        return ResponseEntity.ok(
                batchService.reduceStock(id, request.getQuantity())
        );
    }

    public static class StockReductionRequest {

        private Integer quantity;

        public Integer getQuantity() {
            return quantity;
        }

        public void setQuantity(Integer quantity) {
            this.quantity = quantity;
        }
    }


    public static class MedicineDispenseRequest {

        private Long medicineId;
        private Integer quantity;

        public Long getMedicineId() {
            return medicineId;
        }

        public void setMedicineId(Long medicineId) {
            this.medicineId = medicineId;
        }

        public Integer getQuantity() {
            return quantity;
        }

        public void setQuantity(Integer quantity) {
            this.quantity = quantity;
        }
    }

    @PostMapping("/dispense")
    public ResponseEntity<String> dispenseMedicine(
            @RequestBody MedicineDispenseRequest request) {

        batchService.dispenseMedicine(
                request.getMedicineId(),
                request.getQuantity()
        );

        return ResponseEntity.ok("Medicine dispensed successfully.");
    }
    
    @PostMapping
    public ResponseEntity<MedicineBatch> receiveStock(
            @RequestBody MedicineBatch batch) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(batchService.receiveStock(batch));
    }
}
