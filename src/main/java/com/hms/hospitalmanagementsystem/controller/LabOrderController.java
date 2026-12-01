
package com.hms.hospitalmanagementsystem.controller;

import com.hms.hospitalmanagementsystem.entity.LabOrder;
import com.hms.hospitalmanagementsystem.service.LabOrderService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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

    @PutMapping("/{id}/collect")
    public ResponseEntity<LabOrder> collectLabOrder(@PathVariable Long id) {
        return ResponseEntity.ok(labOrderService.collectLabOrder(id));
    }

    @PutMapping("/{id}/process")
    public ResponseEntity<LabOrder> processLabOrder(@PathVariable Long id) {
        return ResponseEntity.ok(labOrderService.processLabOrder(id));
    }

    public static class LabResultRequest {
        private String result;
        private String resultUnit;
        private String referenceRange;
        private String resultRemarks;
        private String resultFlag;

        public String getResult() {
            return result;
        }

        public void setResult(String result) {
            this.result = result;
        }

        public String getResultUnit() {
            return resultUnit;
        }

        public void setResultUnit(String resultUnit) {
            this.resultUnit = resultUnit;
        }

        public String getReferenceRange() {
            return referenceRange;
        }

        public void setReferenceRange(String referenceRange) {
            this.referenceRange = referenceRange;
        }

        public String getResultRemarks() {
            return resultRemarks;
        }

        public void setResultRemarks(String resultRemarks) {
            this.resultRemarks = resultRemarks;
        }

        public String getResultFlag() {
            return resultFlag;
        }

        public void setResultFlag(String resultFlag) {
            this.resultFlag = resultFlag;
        }
    }

    @PutMapping("/{id}/result")
    public ResponseEntity<LabOrder> enterLabResult(
            @PathVariable Long id,
            @RequestBody LabResultRequest request
    ) {
        return ResponseEntity.ok(
                labOrderService.enterLabResult(
                        id,
                        request.getResult(),
                        request.getResultUnit(),
                        request.getReferenceRange(),
                        request.getResultRemarks(),
                        request.getResultFlag()
                )
        );
    }

    public static class CriticalAcknowledgementRequest {
        private String acknowledgedBy;

        public String getAcknowledgedBy() {
            return acknowledgedBy;
        }

        public void setAcknowledgedBy(String acknowledgedBy) {
            this.acknowledgedBy = acknowledgedBy;
        }
    }

    @PutMapping("/{id}/acknowledge-critical")
    public ResponseEntity<LabOrder> acknowledgeCriticalAlert(
            @PathVariable Long id,
            @RequestBody CriticalAcknowledgementRequest request
    ) {
        return ResponseEntity.ok(
                labOrderService.acknowledgeCriticalAlert(
                        id,
                        request.getAcknowledgedBy()
                )
        );
    }

    public static class LabSignOffRequest {
        private String reviewedBy;

        public String getReviewedBy() {
            return reviewedBy;
        }

        public void setReviewedBy(String reviewedBy) {
            this.reviewedBy = reviewedBy;
        }
    }

    @PutMapping("/{id}/sign-off")
    public ResponseEntity<LabOrder> signOffLabResult(
            @PathVariable Long id,
            @RequestBody LabSignOffRequest request
    ) {
        return ResponseEntity.ok(
                labOrderService.signOffLabResult(
                        id,
                        request.getReviewedBy()
                )
        );
    }

    @GetMapping("/{id}/tat")
    public ResponseEntity<LabOrderTatResponse> getLabOrderTat(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(
                labOrderService.getLabOrderTat(id)
        );
    }
}
