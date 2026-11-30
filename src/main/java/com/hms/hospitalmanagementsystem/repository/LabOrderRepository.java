
package com.hms.hospitalmanagementsystem.repository;

import com.hms.hospitalmanagementsystem.entity.LabOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LabOrderRepository extends JpaRepository<LabOrder, Long> {

    boolean existsBySpecimen(String specimen);

}
