package com.hms.hospitalmanagementsystem.service;

import com.hms.hospitalmanagementsystem.entity.Appointment;
import com.hms.hospitalmanagementsystem.entity.Doctor;
import com.hms.hospitalmanagementsystem.entity.Patient;
import com.hms.hospitalmanagementsystem.repository.AppointmentRepository;
import com.hms.hospitalmanagementsystem.repository.DoctorRepository;
import com.hms.hospitalmanagementsystem.repository.PatientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;

    public AppointmentService(
            AppointmentRepository appointmentRepository,
            PatientRepository patientRepository,
            DoctorRepository doctorRepository
    ) {
        this.appointmentRepository = appointmentRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
    }

    public List<Appointment> getAllAppointments() {
        return appointmentRepository.findAll();
    }

    public List<Appointment> getAppointmentsByDate(LocalDate date) {
        return appointmentRepository
                .findByAppointmentDateOrderByAppointmentTimeAsc(date);
    }

    public List<Appointment> getAppointmentsByDoctorAndDate(
            Long doctorId,
            LocalDate date
    ) {
        return appointmentRepository
                .findByDoctorIdAndAppointmentDateOrderByAppointmentTimeAsc(
                        doctorId, date
                );
    }

    @Transactional
    public Appointment createAppointment(
            String patientMrn,
            Long doctorId,
            LocalDate appointmentDate,
            LocalTime appointmentTime,
            String visitType,
            String priority,
            String symptoms
    ) {
        Patient patient = patientRepository
                .findByMedicalRecordNumber(patientMrn.trim())
                .orElseThrow(() ->
                        new RuntimeException("Patient not found: " + patientMrn));

        Doctor doctor = doctorRepository
                .findById(doctorId)
                .orElseThrow(() ->
                        new RuntimeException("Doctor not found: " + doctorId));

        if (appointmentDate.isBefore(LocalDate.now())) {
            throw new RuntimeException("Appointment date cannot be in the past");
        }

        boolean slotAlreadyBooked = appointmentRepository
            .existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatusNot(
                doctorId, appointmentDate, appointmentTime, "Cancelled"
            );

        if (slotAlreadyBooked) {
            throw new RuntimeException("This doctor already has an appointment at that time");
        }

        Appointment appointment = new Appointment();
        appointment.setPatient(patient);
        appointment.setDoctor(doctor);
        appointment.setAppointmentDate(appointmentDate);
        appointment.setAppointmentTime(appointmentTime);
        appointment.setVisitType(visitType);
        appointment.setPriority(priority);
        appointment.setSymptoms(symptoms);
        appointment.setStatus("Confirmed");
        appointment.setRoom("Not Assigned");

        return appointmentRepository.save(appointment);
    }

    @Transactional
    public Appointment cancelAppointment(Long appointmentId) {

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() ->
                        new RuntimeException("Appointment not found: " + appointmentId));

        if ("Cancelled".equalsIgnoreCase(appointment.getStatus())) {
            throw new RuntimeException("Appointment is already cancelled");
        }

        appointment.setStatus("Cancelled");

        return appointmentRepository.save(appointment);
    }

    @Transactional
    public void deleteAppointment(Long appointmentId) {
        if (!appointmentRepository.existsById(appointmentId)) {
            throw new RuntimeException("Appointment not found: " + appointmentId);
        }

        appointmentRepository.deleteById(appointmentId);
    }

    @Transactional
    public Appointment rescheduleAppointment(
            Long appointmentId,
            LocalDate newDate,
            LocalTime newTime
    ) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() ->
                        new RuntimeException("Appointment not found: " + appointmentId));

        if ("Cancelled".equalsIgnoreCase(appointment.getStatus())) {
            throw new RuntimeException("Cannot reschedule a cancelled appointment");
        }

        if (newDate.isBefore(LocalDate.now())) {
            throw new RuntimeException("Appointment date cannot be in the past");
        }

        boolean slotAlreadyBooked =
                appointmentRepository
                        .existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndIdNotAndStatusNot(
                                appointment.getDoctor().getId(),
                                newDate,
                                newTime,
                                appointmentId,
                                "Cancelled"
                        );

        if (slotAlreadyBooked) {
            throw new RuntimeException(
                    "This doctor already has an appointment at that time"
            );
        }

        appointment.setAppointmentDate(newDate);
        appointment.setAppointmentTime(newTime);

        return appointmentRepository.save(appointment);
    }

    @Transactional
    public Appointment updateAppointmentStatus(Long appointmentId, String newStatus) {

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() ->
                        new RuntimeException("Appointment not found: " + appointmentId));

        String currentStatus = appointment.getStatus();

        if ("Cancelled".equalsIgnoreCase(currentStatus)) {
            throw new RuntimeException("Cannot update a cancelled appointment");
        }

        if ("Completed".equalsIgnoreCase(currentStatus)) {
            throw new RuntimeException("Completed appointments cannot be updated");
        }

        if ("In Progress".equalsIgnoreCase(currentStatus)
                && !"Completed".equalsIgnoreCase(newStatus)) {
            throw new RuntimeException("In Progress appointments can only be marked as Completed");
        }

        if ("Confirmed".equalsIgnoreCase(currentStatus)
                && !("In Progress".equalsIgnoreCase(newStatus)
                || "Cancelled".equalsIgnoreCase(newStatus))) {
            throw new RuntimeException("Confirmed appointments can only be marked In Progress or Cancelled");
        }

        if (!("Confirmed".equalsIgnoreCase(newStatus)
                || "In Progress".equalsIgnoreCase(newStatus)
                || "Completed".equalsIgnoreCase(newStatus)
                || "Cancelled".equalsIgnoreCase(newStatus))) {
            throw new RuntimeException("Invalid appointment status");
        }

        appointment.setStatus(newStatus);
        return appointmentRepository.save(appointment);
    }

    @Transactional
    public Appointment checkInAppointment(Long appointmentId) {

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() ->
                        new RuntimeException("Appointment not found: " + appointmentId));

        if ("Cancelled".equalsIgnoreCase(appointment.getStatus())) {
            throw new RuntimeException("Cannot check in a cancelled appointment");
        }

        if ("Completed".equalsIgnoreCase(appointment.getStatus())) {
            throw new RuntimeException("Completed appointments cannot be checked in");
        }

        if (appointment.getCheckInTime() != null) {
            throw new RuntimeException("Patient is already checked in");
        }

        if (!appointment.getAppointmentDate().equals(LocalDate.now())) {
            throw new RuntimeException("Only today's appointments can be checked in");
        }

        Integer nextQueueNumber = appointmentRepository
                .findByAppointmentDateOrderByAppointmentTimeAsc(LocalDate.now())
                .stream()
                .filter(item -> item.getQueueNumber() != null)
                .mapToInt(Appointment::getQueueNumber)
                .max()
                .orElse(0) + 1;

        appointment.setQueueNumber(nextQueueNumber);
        appointment.setCheckInTime(LocalTime.now());

        return appointmentRepository.save(appointment);
    }
}