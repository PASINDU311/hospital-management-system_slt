
package com.hms.hospitalmanagementsystem.service;

import com.hms.hospitalmanagementsystem.entity.Admission;
import com.hms.hospitalmanagementsystem.entity.Patient;
import com.hms.hospitalmanagementsystem.entity.Bed;
import com.hms.hospitalmanagementsystem.entity.Doctor;

import com.hms.hospitalmanagementsystem.repository.AdmissionRepository;
import com.hms.hospitalmanagementsystem.repository.PatientRepository;
import com.hms.hospitalmanagementsystem.repository.BedRepository;
import com.hms.hospitalmanagementsystem.repository.DoctorRepository;
import com.hms.hospitalmanagementsystem.repository.PaymentRepository;
import com.hms.hospitalmanagementsystem.repository.MedicineDispensingRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class AdmissionService {

    private final AdmissionRepository admissionRepository;
    private final PatientRepository patientRepository;
    private final BedRepository bedRepository;
    private final DoctorRepository doctorRepository;
    private final PaymentRepository paymentRepository;
    private final MedicineDispensingRepository medicineDispensingRepository;

    public AdmissionService(
                AdmissionRepository admissionRepository,
                PatientRepository patientRepository,
                BedRepository bedRepository,
                DoctorRepository doctorRepository,
                MedicineDispensingRepository medicineDispensingRepository,
                PaymentRepository paymentRepository) {

        this.admissionRepository = admissionRepository;
        this.patientRepository = patientRepository;
        this.bedRepository = bedRepository;
        this.doctorRepository = doctorRepository;
        this.paymentRepository = paymentRepository;
        this.medicineDispensingRepository = medicineDispensingRepository;
    } 

    @Transactional
    public Admission createAdmission(Admission admission) {

        Patient patient = patientRepository.findById(
                admission.getPatient().getId()
        ).orElseThrow(() ->
                new RuntimeException("Patient not found"));

        Bed bed = bedRepository.findById(
                admission.getBed().getId()
        ).orElseThrow(() ->
                new RuntimeException("Bed not found"));

        Doctor doctor = doctorRepository.findById(
                admission.getDoctor().getId()
        ).orElseThrow(() ->
                new RuntimeException("Doctor not found"));

        if (!"AVAILABLE".equals(bed.getStatus())) {
            throw new RuntimeException("Bed is not available");
        }

        if (admission.getInsuranceCoverage() == null ||
                        admission.getInsuranceCoverage() < 0 ||
                        admission.getInsuranceCoverage() > 100) {
                throw new RuntimeException("Insurance coverage must be between 0 and 100");
        }

        if (admission.getDeposit() == null ||
                        admission.getDeposit().compareTo(BigDecimal.ZERO) < 0) {
                throw new RuntimeException("Deposit cannot be null or negative");
        }

        bed.setStatus("OCCUPIED");

        admission.setPatient(patient);
        admission.setBed(bed);
        admission.setDoctor(doctor);
        admission.setStatus("ADMITTED");

        bedRepository.save(bed);

        return admissionRepository.save(admission);
    }

    
        @Transactional
        public Admission dischargeAdmission(Long id) {

                Admission admission = admissionRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException("Admission not found"));

                if (!"ADMITTED".equals(admission.getStatus())) {
                        throw new RuntimeException("Patient is not currently admitted");
                }

                BigDecimal roomCharges = calculateRoomCharges(id);
                BigDecimal nursingCharges = calculateNursingCharges(id);

                List<com.hms.hospitalmanagementsystem.entity.MedicineDispensing> dispensings =
                        medicineDispensingRepository.findByAdmissionId(id);

                BigDecimal pharmacyCharges = dispensings.stream()
                        .map(item -> item.getUnitPrice().multiply(
                                BigDecimal.valueOf(item.getQuantity())
                        ))
                        .reduce(BigDecimal.ZERO, BigDecimal::add);

                BigDecimal totalAmount = roomCharges
                        .add(nursingCharges)
                        .add(pharmacyCharges);

                BigDecimal insuranceCoverage = admission.getInsuranceCoverage() != null
                        ? BigDecimal.valueOf(admission.getInsuranceCoverage())
                        : BigDecimal.ZERO;

                BigDecimal deposit = admission.getDeposit() != null
                        ? admission.getDeposit()
                        : BigDecimal.ZERO;

                BigDecimal patientAmount = totalAmount
                        .multiply(BigDecimal.ONE.subtract(
                                insuranceCoverage.divide(
                                        BigDecimal.valueOf(100),
                                        4,
                                        java.math.RoundingMode.HALF_UP
                                )
                        ))
                        .subtract(deposit);

                BigDecimal previousPayments = paymentRepository
                        .findByAdmissionId(id)
                        .stream()
                        .map(payment -> payment.getAmount())
                        .reduce(BigDecimal.ZERO, BigDecimal::add);

                BigDecimal balanceDue = patientAmount
                        .subtract(previousPayments);

                if (balanceDue.compareTo(BigDecimal.ZERO) > 0) {
                        throw new RuntimeException(
                                "Cannot discharge patient. Outstanding balance: Rs. "
                                        + balanceDue.setScale(2, java.math.RoundingMode.HALF_UP)
                        );
                }

                Bed bed = admission.getBed();

                admission.setStatus("DISCHARGED");
                bed.setStatus("AVAILABLE");

                bedRepository.save(bed);

                return admissionRepository.save(admission);
        }


    public List<Admission> getAllAdmissions() {
        return admissionRepository.findAll();
    }

    public Admission getAdmissionById(Long id) {
        return admissionRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Admission not found"));
    }

        public BigDecimal calculateRoomCharges(Long admissionId) {

                Admission admission = admissionRepository.findById(admissionId)
                        .orElseThrow(() ->
                                new RuntimeException("Admission not found"));

                BigDecimal dailyRate = admission.getBed()
                        .getWard()
                        .getDailyRate();

                if (dailyRate == null || dailyRate.compareTo(BigDecimal.ZERO) <= 0) {
                        throw new RuntimeException("Invalid ward daily rate");
                }

                long days = java.time.temporal.ChronoUnit.DAYS.between(
                        admission.getAdmissionDate(),
                        LocalDate.now()
                ) + 1;

                return dailyRate.multiply(BigDecimal.valueOf(days));
                }

                public BigDecimal calculateNursingCharges(Long admissionId) {

                Admission admission = admissionRepository.findById(admissionId)
                        .orElseThrow(() ->
                                new RuntimeException("Admission not found"));

                BigDecimal nursingDailyRate = admission.getBed()
                        .getWard()
                        .getNursingDailyRate();

                if (nursingDailyRate == null ||
                        nursingDailyRate.compareTo(BigDecimal.ZERO) < 0) {
                        throw new RuntimeException("Invalid nursing daily rate");
                }

                long days = java.time.temporal.ChronoUnit.DAYS.between(
                        admission.getAdmissionDate(),
                        LocalDate.now()
                ) + 1;

                return nursingDailyRate.multiply(BigDecimal.valueOf(days));
        }

        
}
