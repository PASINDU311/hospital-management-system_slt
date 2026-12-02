
package com.hms.hospitalmanagementsystem.repository;

import com.hms.hospitalmanagementsystem.entity.MedicineBatch;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface MedicineBatchRepository
        extends JpaRepository<MedicineBatch, Long> {

    List<MedicineBatch> findByMedicineId(Long medicineId);

    boolean existsByMedicineIdAndBatchNumber(
            Long medicineId,
            String batchNumber
    );

    List<MedicineBatch> findByExpiryDateBefore(LocalDate date);

    List<MedicineBatch> findByExpiryDateBeforeAndAvailableQuantityGreaterThan(
            LocalDate date,
            Integer quantity
    );

    List<MedicineBatch> findByAvailableQuantityLessThanEqual(
            Integer quantity
    );

    @Query("SELECT b FROM MedicineBatch b WHERE b.availableQuantity <= b.medicine.reorderLevel")
    List<MedicineBatch> findLowStockBatches();

    List<MedicineBatch> findByMedicineIdAndAvailableQuantityGreaterThanAndExpiryDateAfterOrderByExpiryDateAsc(
            Long medicineId,
            Integer quantity,
            LocalDate date
    );
}


