
import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import './Doctors.css';
import DoctorRegistration from '../../components/doctors/DoctorRegistration';
import AppointmentBooking from '../../components/doctors/AppointmentBooking';
import DoctorScheduleForm from '../../components/doctors/DoctorScheduleForm';
import AppointmentReschedule from './AppointmentReschedule';

function Doctors() {
    const [isRegistrationOpen, setIsRegistrationOpen] = useState(false);
    const [isAppointmentBookingOpen, setIsAppointmentBookingOpen] = useState(false);
    const [isScheduleFormOpen, setIsScheduleFormOpen] = useState(false);
    const [scheduleToEdit, setScheduleToEdit] = useState(null);
    const [activeScheduleView, setActiveScheduleView] = useState('weekly');
        const [currentWeekStart, setCurrentWeekStart] = useState(() => {
        const today = new Date();
        const day = today.getDay();
        const monday = new Date(today);
        monday.setDate(today.getDate() - (day === 0 ? 6 : day - 1));
        monday.setHours(0, 0, 0, 0);
        return monday;
    });
    const [selectedScheduleDate, setSelectedScheduleDate] = useState(
        new Date().toLocaleDateString('en-CA')
    );
    const [selectedDepartment, setSelectedDepartment] = useState('All');
    

    const [registeredDoctors, setRegisteredDoctors] = useState([]);
    const [doctorSchedules, setDoctorSchedules] = useState([]);
    const [schedulesLoading, setSchedulesLoading] = useState(true);
    const [schedulesError, setSchedulesError] = useState('');
    const daySchedules = doctorSchedules.filter(
        (schedule) => schedule.scheduleDate === selectedScheduleDate
    );
    const [doctorToEdit, setDoctorToEdit] = useState(null);
    const [doctorsLoading, setDoctorsLoading] = useState(true);
    const [doctorsError, setDoctorsError] = useState('');
    const [appointmentsLoading, setAppointmentsLoading] = useState(true);
    const [fastBookingPatientSearch, setFastBookingPatientSearch] = useState('');
    const [fastBookingDepartment, setFastBookingDepartment] = useState('');
    const [fastBookingDoctorId, setFastBookingDoctorId] = useState('');
    const [fastBookingDate, setFastBookingDate] = useState('');
    const [fastBookingTime, setFastBookingTime] = useState('');
    const [fastBookingSymptoms, setFastBookingSymptoms] = useState('');
    const [fastBookingSlip, setFastBookingSlip] = useState(null);
    const filteredFastBookingDoctors = registeredDoctors.filter(
        (doctor) => doctor.department === fastBookingDepartment
    );
    const filteredFastBookingSchedules = doctorSchedules.filter(
        (schedule) =>
            String(schedule.doctor?.id) === String(fastBookingDoctorId) &&
            schedule.scheduleDate === fastBookingDate &&
            schedule.status === 'Available'
    );
    const fastBookingTimeSlots = filteredFastBookingSchedules.flatMap(
        (schedule) => {
            const slots = [];
            const [startHour, startMinute] = schedule.startTime.split(':').map(Number);
            const [endHour, endMinute] = schedule.endTime.split(':').map(Number);

            let currentMinutes = startHour * 60 + startMinute;
            const endMinutes = endHour * 60 + endMinute;

            while (currentMinutes + 30 <= endMinutes) {
                const hours = Math.floor(currentMinutes / 60);
                const minutes = currentMinutes % 60;

                const timeValue =
                    `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

                const displayTime = new Date(
                    `2000-01-01T${timeValue}:00`
                ).toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true
                });

                slots.push({
                    value: timeValue,
                    label: displayTime
                });

                currentMinutes += 30;
            }

            return slots;
        }
    );
    
    const [fastBookingPatients, setFastBookingPatients] = useState([]);
    const filteredFastBookingPatients = fastBookingPatients.filter((patient) => {
        const search = fastBookingPatientSearch.trim().toLowerCase();

        if (!search) return false;

        return (
            patient.name?.toLowerCase().includes(search) ||
            patient.medicalRecordNumber?.toLowerCase().includes(search)
        );
    });

    const handleSelectFastBookingPatient = (patient) => {
        setFastBookingPatientSearch(
            `${patient.name} (${patient.medicalRecordNumber})`
        );
    };

    const handleFastBookingDepartmentChange = (event) => {
        setFastBookingDepartment(event.target.value);
        setFastBookingDoctorId('');
    };

    const handleFastBookingSubmit = async () => {
        if (
            !fastBookingPatientSearch.trim() ||
            !fastBookingDoctorId ||
            !fastBookingDate ||
            !fastBookingTime
        ) {
            alert('Please complete all required booking fields.');
            return;
        }

        const selectedPatient = fastBookingPatients.find(
            (patient) =>
                fastBookingPatientSearch ===
                `${patient.name} (${patient.medicalRecordNumber})`
        );

        if (!selectedPatient) {
            alert('Please select a valid registered patient.');
            return;
        }

        const appointmentData = {
            patientMrn: selectedPatient.medicalRecordNumber,
            doctorId: Number(fastBookingDoctorId),
            appointmentDate: fastBookingDate,
            appointmentTime: fastBookingTime,
            visitType: 'First Visit',
            priority: 'Routine',
            symptoms: fastBookingSymptoms,
            status: 'Confirmed',
            room: 'Not Assigned'
        };

        try {
            const savedAppointment = await api.post(
                '/appointments',
                appointmentData
            );
            setFastBookingSlip(savedAppointment);
            console.log('Saved Appointment:', savedAppointment);
            const slipPatient = savedAppointment.patient;
            const slipDoctor = savedAppointment.doctor;

            console.log('Patient:', slipPatient);
            console.log('Doctor:', slipDoctor);
            const updatedAppointments = await api.get('/appointments');
            setAppointments(updatedAppointments);
            setFastBookingPatientSearch('');
            setFastBookingDepartment('');
            setFastBookingDoctorId('');
            setFastBookingDate('');
            setFastBookingTime('');
            setFastBookingSymptoms('');
            alert('Appointment booked successfully!');
            setTimeout(() => {
                window.print();
            }, 300);
        } catch (error) {
            console.error('Fast booking failed:', error);
            console.error('Backend response:', error.response?.data);
            alert(
                error.response?.data?.message ||
                JSON.stringify(error.response?.data) ||
                'Failed to book appointment. Please check the console.'
            );
        }
    };

    const departmentSchedules = doctorSchedules.filter((schedule) => {
        if (selectedDepartment === 'All') {
            return true;
        }

        return schedule.doctor?.department === selectedDepartment;
    });

    const weekEnd = new Date(currentWeekStart);
    weekEnd.setDate(currentWeekStart.getDate() + 6);

    const weeklySchedules = doctorSchedules.filter((schedule) => {
        const scheduleDate = new Date(`${schedule.scheduleDate}T00:00:00`);

        return (
            scheduleDate >= currentWeekStart &&
            scheduleDate <= weekEnd
        );
    });

    const weekLabel = `${currentWeekStart.toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit'
    })} – ${weekEnd.toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric'
    })}`;

    const weekDays = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(currentWeekStart);
        date.setDate(currentWeekStart.getDate() + index);

        const dateKey = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, '0'),
            String(date.getDate()).padStart(2, '0')
        ].join('-');

        return {
            dateKey,
            dayName: date.toLocaleDateString('en-US', {
                weekday: 'short'
            }),
            dayNumber: date.getDate(),
            schedules: weeklySchedules.filter(
                (schedule) => schedule.scheduleDate === dateKey
            )
        };
    });

    useEffect(() => {
        let isMounted = true;

        const fetchDoctors = async () => {
            try {
                const doctors = await api.get('/doctors');

                if (isMounted) {
                    setRegisteredDoctors(doctors);
                    setDoctorsError('');
                }
            } catch (error) {
                if (isMounted) {
                    setDoctorsError(error.message || 'Failed to load doctors.');
                }
            } finally {
                if (isMounted) {
                    setDoctorsLoading(false);
                }
            }
        };

        fetchDoctors();

        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        const fetchFastBookingPatients = async () => {
            try {
                const data = await api.get('/patients');
                setFastBookingPatients(data);
            } catch (error) {
                console.error('Failed to load patients:', error);
            }
        };

        fetchFastBookingPatients();
    }, []);


    useEffect(() => {
        const fetchDoctorSchedules = async () => {
            try {
                const data = await api.get('/doctor-schedules');
                setDoctorSchedules(data);
                setSchedulesError('');
            } catch (error) {
                setSchedulesError(
                    error.message || 'Failed to load doctor schedules.'
                );
            } finally {
                setSchedulesLoading(false);
            }
        };

        fetchDoctorSchedules();
    }, []);


    // Automatic Live Appointment Queue Refresh
    useEffect(() => {
        let isMounted = true;

        const fetchAppointments = async () => {
            try {
                const data = await api.get('/appointments');

                if (isMounted) {
                    setAppointments(data);
                }
            } catch (error) {
                console.error('Failed to refresh appointments:', error);
            } finally {
                if (isMounted) {
                    setAppointmentsLoading(false);
                }
            }
        };

        // Initial load
        fetchAppointments();

        // Automatically refresh every 5 seconds
        const refreshInterval = setInterval(() => {
            fetchAppointments();
        }, 5000);

        return () => {
            isMounted = false;
            clearInterval(refreshInterval);
        };
    }, []);
    const handleRegisterDoctor = async (doctorData) => {
        try {
            const newDoctor = await api.post('/doctors', doctorData);

            setRegisteredDoctors((previousDoctors) => [
                ...previousDoctors,
                newDoctor,
            ]);

            setIsRegistrationOpen(false);
        } catch (error) {
            alert(error.message || 'Failed to register doctor.');
        }
    };

    const handleUpdateDoctor = async (doctorData) => {
        try {
            const updatedDoctor = await api.put(
                `/doctors/${doctorToEdit.id}`,
                doctorData
            );

            setRegisteredDoctors((previousDoctors) =>
                previousDoctors.map((doctor) =>
                    doctor.id === doctorToEdit.id
                        ? updatedDoctor
                        : doctor
                )
            );

            setDoctorToEdit(null);
            setIsRegistrationOpen(false);
        } catch (error) {
            alert(error.message || 'Failed to update doctor.');
        }
    };

    const handleDeleteDoctor = async (doctorId) => {
        const confirmDelete = window.confirm(
            'Are you sure you want to delete this doctor?'
        );

        if (!confirmDelete) {
            return;
        }

        try {
            await api.delete(`/doctors/${doctorId}`);

            setRegisteredDoctors((previousDoctors) =>
                previousDoctors.filter(
                    (doctor) => doctor.id !== doctorId
                )
            );
        } catch (error) {
            alert(error.message || 'Failed to delete doctor.');
        }
    };

    const [appointments, setAppointments] = useState([]);
    const bookedFastBookingTimes = appointments
        .filter(
            (appointment) =>
                String(appointment.doctor?.id) === String(fastBookingDoctorId) &&
                appointment.appointmentDate === fastBookingDate &&
                appointment.status !== 'Cancelled'
        )
        .map((appointment) => appointment.appointmentTime);
    const [appointmentStatusFilter, setAppointmentStatusFilter] = useState('All Statuses');
    const [currentPage, setCurrentPage] = useState(1);


    const [appointmentToReschedule, setAppointmentToReschedule] = useState(null);

    const filteredAppointments = appointments.filter((appointment) => {
        if (appointmentStatusFilter === 'All Statuses') {
            return true;
        }

        return appointment.status === appointmentStatusFilter;
    });

    const appointmentsPerPage = 5;

    const totalPages = Math.ceil(
        filteredAppointments.length / appointmentsPerPage
    );

    const startIndex = (currentPage - 1) * appointmentsPerPage;

    const sortedAppointments = [...filteredAppointments].sort((a, b) => {
        const dateComparison = a.appointmentDate.localeCompare(b.appointmentDate);

        if (dateComparison !== 0) {
            return dateComparison;
        }

        if (a.queueNumber != null && b.queueNumber != null) {
            return a.queueNumber - b.queueNumber;
        }

        if (a.queueNumber != null) return -1;
        if (b.queueNumber != null) return 1;

        return a.appointmentTime.localeCompare(b.appointmentTime);
    });

    const currentAppointments = sortedAppointments.slice(
        startIndex,
        startIndex + appointmentsPerPage
    );

    const handleRefreshAppointments = async () => {
        try {
            const data = await api.get('/appointments');
            setAppointments(data);
            setCurrentPage(1);
            alert('Appointment queue refreshed successfully!');
        } catch (error) {
            alert(error.message || 'Failed to refresh appointments.');
        }
    };

    const handleRescheduleAppointment = async (rescheduleData) => {
        try {
            const updatedAppointment = await api.put(
                `/appointments/${appointmentToReschedule.id}/reschedule`,
                rescheduleData
            );

            setAppointments((previousAppointments) =>
                previousAppointments.map((appointment) =>
                    appointment.id === updatedAppointment.id
                        ? updatedAppointment
                        : appointment
                )
            );

            setAppointmentToReschedule(null);
            alert('Appointment rescheduled successfully!');
        } catch (error) {
            alert(
                error.response?.data?.message ||
                error.message ||
                'Failed to reschedule appointment.'
            );
        }
    };

    const handleUpdateAppointmentStatus = async (appointment, newStatus) => {
        try {
            const updatedAppointment = await api.put(
                `/appointments/${appointment.id}/status`,
                { status: newStatus }
            );

            setAppointments((previousAppointments) =>
                previousAppointments.map((item) =>
                    item.id === updatedAppointment.id
                        ? updatedAppointment
                        : item
                )
            );

            alert(`Appointment status updated to ${newStatus}!`);
        } catch (error) {
            alert(
                error.response?.data?.message ||
                error.message ||
                'Failed to update appointment status.'
            );
        }
    };

    const handleBookAppointment = async (appointmentData) => {
        try {
            const savedAppointment = await api.post(
                '/appointments',
                appointmentData
            );

            setAppointments((previousAppointments) => [
                ...previousAppointments,
                savedAppointment,
            ]);

            setIsAppointmentBookingOpen(false);
            alert('Appointment booked successfully!');
        } catch (error) {
            alert(error.message || 'Failed to book appointment.');
        }
    };


    const handleCreateSchedule = async (scheduleData) => {
        try {
            const savedSchedule = await api.post(
                '/doctor-schedules',
                scheduleData
            );

            setDoctorSchedules((previousSchedules) => [
                ...previousSchedules,
                savedSchedule
            ]);

            setIsScheduleFormOpen(false);
            alert('Doctor schedule created successfully!');
        } catch (error) {
            throw new Error(
                error.message || 'Failed to create doctor schedule.'
            );
        }
    };

    const handleUpdateSchedule = async (scheduleData) => {
        try {
            const updatedSchedule = await api.put(
                `/doctor-schedules/${scheduleToEdit.id}`,
                scheduleData
            );

            setDoctorSchedules((previousSchedules) =>
                previousSchedules.map((schedule) =>
                    schedule.id === scheduleToEdit.id
                        ? updatedSchedule
                        : schedule
                )
            );

            setIsScheduleFormOpen(false);
            setScheduleToEdit(null);
            alert('Doctor schedule updated successfully!');
        } catch (error) {
            throw new Error(error.message || 'Failed to update doctor schedule.');
        }
    };


    const handleDeleteSchedule = async (scheduleId) => {
        const confirmDelete = window.confirm(
            'Are you sure you want to delete this doctor schedule?'
        );

        if (!confirmDelete) {
            return;
        }

        try {
            await api.delete(`/doctor-schedules/${scheduleId}`);

            setDoctorSchedules((previousSchedules) =>
                previousSchedules.filter(
                    (schedule) => schedule.id !== scheduleId
                )
            );

            alert('Doctor schedule deleted successfully!');
        } catch (error) {
            alert(error.message || 'Failed to delete doctor schedule.');
        }
    };


    const today = new Date().toLocaleDateString('en-CA');

    const todayAppointments = appointments.filter(
        (appointment) => appointment.appointmentDate === today
    );

    const cancelledToday = todayAppointments.filter(
        (appointment) => appointment.status === 'Cancelled'
    ).length;

    const todaySchedules = doctorSchedules.filter(
        (schedule) => schedule.scheduleDate === today
    );

    const totalScheduledHours = (
        todaySchedules.reduce((total, schedule) => {
            const start = new Date(`2000-01-01T${schedule.startTime}`);
            const end = new Date(`2000-01-01T${schedule.endTime}`);

            return total + (end - start) / (1000 * 60 * 60);
        }, 0)
    ).toFixed(1);



  const summaryCards = [
    {
        title: 'Registered Doctors',
        value: appointmentsLoading ? '...' : registeredDoctors.length,
        total: 'Registered',
        icon: 'stethoscope',
        color: 'teal',
    },
    {
        title: 'Scheduled Today',
        value: appointmentsLoading ? '...' : todayAppointments.length,
        total: 'Bookings',
        icon: 'event_available',
        color: 'blue',
    },
    {
        title: 'Slot Capacity',
        value: schedulesLoading ? '...' : `${totalScheduledHours} hrs`,
        total: 'Scheduled Today',
        icon: 'pie_chart',
        color: 'purple',
    },
    {
        title: 'Cancelled / Void',
        value: appointmentsLoading ? '...' : cancelledToday,
        total: 'Cancelled Today',
        icon: 'event_busy',
        color: 'red',
    },
  ];

  return (
    <div className="doctors-page">

      {/* Doctors Dashboard Header */}
      <section className="doctors-hero">
        <div className="doctors-hero-info">
          <span className="doctors-eyebrow">
            CENTRAL CLINICAL ROSTER
          </span>

          <h1>
            Doctor Rostering
            <br />
            & Appointment Scheduling
          </h1>

          <p>
            Coordinate outpatient clinics, physician surgical
            rotations, and live consultation pipelines across
            hospital departments.
          </p>
        </div>

        <div className="doctors-kpi-grid">
          {summaryCards.map((card) => (
            <div
              className="doctors-kpi-card"
              key={card.title}
            >
              <div className={`doctors-kpi-icon ${card.color}`}>
                <span className="material-symbols-outlined">
                  {card.icon}
                </span>
              </div>

              <div className="doctors-kpi-details">
                <p>{card.title}</p>

                <div className="doctors-kpi-value">
                  <strong>{card.value}</strong>
                  <span>{card.total}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

        {isRegistrationOpen && (
        <DoctorRegistration
            onClose={() => {
            setIsRegistrationOpen(false);
            setDoctorToEdit(null);
            }}
            onSave={doctorToEdit ? handleUpdateDoctor : handleRegisterDoctor}
            doctorToEdit={doctorToEdit}
        />
        )}

        {isAppointmentBookingOpen && (
            <AppointmentBooking
                onClose={() => setIsAppointmentBookingOpen(false)}
                onSave={handleBookAppointment}
                doctors={registeredDoctors}
            />
        )}

        {appointmentToReschedule && (
            <AppointmentReschedule
                appointment={appointmentToReschedule}
                onClose={() => setAppointmentToReschedule(null)}
                onSave={handleRescheduleAppointment}
            />
        )}


        {isScheduleFormOpen && (
            <DoctorScheduleForm
                onClose={() => {
                    setIsScheduleFormOpen(false);
                    setScheduleToEdit(null);
                }}
                onSave={scheduleToEdit ? handleUpdateSchedule : handleCreateSchedule}
                doctors={registeredDoctors}
                scheduleToEdit={scheduleToEdit}
            />
        )}


      {/* Schedule Navigation */}
      <section className="schedule-navigation">

        <div className="schedule-view-tabs">
            <button
                type="button"
                className={`schedule-tab ${activeScheduleView === 'weekly' ? 'active' : ''}`}
                onClick={() => setActiveScheduleView('weekly')}
            >
                <span className="material-symbols-outlined">calendar_view_week</span>
                Weekly Matrix
            </button>

            <button
                type="button"
                className={`schedule-tab ${activeScheduleView === 'day' ? 'active' : ''}`}
                onClick={() => setActiveScheduleView('day')}
            >
                <span className="material-symbols-outlined">view_day</span>
                Day Schedule
            </button>

            <button
                type="button"
                className={`schedule-tab ${activeScheduleView === 'roster' ? 'active' : ''}`}
                onClick={() => setActiveScheduleView('roster')}
            >
                <span className="material-symbols-outlined">table_chart</span>
                Roster Table
            </button>

            <button
                type="button"
                className={`schedule-tab ${activeScheduleView === 'department' ? 'active' : ''}`}
                onClick={() => setActiveScheduleView('department')}
            >
                <span className="material-symbols-outlined">domain</span>
                Department View
            </button>
        </div>

        <div className="schedule-navigation-actions">
            <button
                type="button"
                className="week-navigation-btn"
                onClick={() => {
                    setCurrentWeekStart((previousWeek) => {
                        const newWeek = new Date(previousWeek);
                        newWeek.setDate(newWeek.getDate() - 7);
                        return newWeek;
                    });
                }}
            >
                <span className="material-symbols-outlined">chevron_left</span>
            </button>

          <div className="current-week">
            <span className="material-symbols-outlined">calendar_month</span>
            <span>
              Week of
              <strong>{weekLabel}</strong>
            </span>
          </div>

            <button
                type="button"
                className="week-navigation-btn"
                onClick={() => {
                    setCurrentWeekStart((previousWeek) => {
                        const newWeek = new Date(previousWeek);
                        newWeek.setDate(newWeek.getDate() + 7);
                        return newWeek;
                    });
                }}
            >
                <span className="material-symbols-outlined">chevron_right</span>
            </button>

            <button
                type="button"
                className="today-btn"
                onClick={() => {
                    const today = new Date();
                    const day = today.getDay();
                    const monday = new Date(today);
                    monday.setDate(today.getDate() - (day === 0 ? 6 : day - 1));
                    monday.setHours(0, 0, 0, 0);
                    setCurrentWeekStart(monday);
                }}
            >
                Today
            </button>

            <button
                type="button"
                className="new-schedule-btn"
                onClick={() => setIsScheduleFormOpen(true)}
            >
                <span className="material-symbols-outlined">event_note</span>
                New Doctor Schedule
            </button>

          <button
            type="button"
            className="book-appointment-btn"
            onClick={() => setIsAppointmentBookingOpen(true)}
          >
            <span className="material-symbols-outlined">add_circle</span>
            Book New Appointment
          </button>

          <button
            type="button"
            className="register-doctor-btn"
            onClick={() => setIsRegistrationOpen(true)}
          >
            <span className="material-symbols-outlined">person_add</span>
            Register New Doctor
          </button>
        </div>

      </section>


      {/* Department Schedule Matrix */}
      <section className="department-schedule">

        {activeScheduleView === 'day' && (
            <div className="day-schedule-controls">
                <label htmlFor="schedule-date">Select Date:</label>
                <input
                    id="schedule-date"
                    type="date"
                    value={selectedScheduleDate}
                    onChange={(event) => setSelectedScheduleDate(event.target.value)}
                />
                <span>{daySchedules.length} schedules found</span>
            </div>
        )}

        {activeScheduleView === 'department' && (
            <div className="day-schedule-controls">
                <label htmlFor="schedule-department">
                    Select Department:
                </label>

                <select
                    id="schedule-department"
                    className="department-filter-select"
                    value={selectedDepartment}
                    onChange={(event) => setSelectedDepartment(event.target.value)}
                >
                    <option value="All">All Departments</option>

                    {[...new Set(
                        registeredDoctors.map((doctor) => doctor.department)
                    )].filter(Boolean).map((department) => (
                        <option key={department} value={department}>
                            {department}
                        </option>
                    ))}
                </select>

                <span>{departmentSchedules.length} schedules found</span>
            </div>
        )}

        <div className="schedule-matrix-header">
          <div className="schedule-matrix-title">
            <span className="matrix-title-dot"></span>
            <div>
              <h2>Department Schedule Matrix</h2>
                <h2>
                    {activeScheduleView === 'roster'
                        ? 'Doctor Roster Table'
                        : activeScheduleView === 'day'
                            ? 'Daily Doctor Schedule'
                            : activeScheduleView === 'department'
                                ? 'Department Schedule View'
                                : 'Department Schedule Matrix'}
                </h2>
              <p>Live clinical bed & cabin assignment (Monday – Sunday)</p>
            </div>
          </div>

          <div className="schedule-legend">
            <span><i className="legend-confirmed"></i> Confirmed Consultation</span>
            <span><i className="legend-progress"></i> In-Consultation</span>
            <span><i className="legend-surgery"></i> Surgical Procedure</span>
            <span><i className="legend-available"></i> Available / Walk-in</span>
          </div>
        </div>

        
        <div className="schedule-matrix-scroll">
            {schedulesLoading ? (
                <p>Loading doctor schedules...</p>
            ) : schedulesError ? (
                <p>{schedulesError}</p>
            ) : activeScheduleView === 'weekly' ? (

                <div className="weekly-calendar-grid">
                    {weekDays.map((day) => (
                        <div
                            className={`weekly-calendar-day ${
                                day.dateKey === new Date().toLocaleDateString('en-CA')
                                    ? 'today-highlight'
                                    : ''
                            }`}
                            key={day.dateKey}
                        >
                            <div className="weekly-calendar-day-header">
                                <strong>{day.dayName}</strong>
                                <span>{day.dayNumber}</span>
                            </div>

                            <div className="weekly-calendar-day-content">
                                {day.schedules.length === 0 ? (
                                    <p className="weekly-calendar-empty">
                                        No schedules
                                    </p>
                                ) : (
                                    day.schedules.map((schedule) => (
                                        <div
                                            className="weekly-schedule-card"
                                            key={schedule.id}
                                        >
                                            <strong>
                                                Dr. {schedule.doctor?.firstName}{' '}
                                                {schedule.doctor?.lastName}
                                            </strong>

                                            <span>{schedule.activity}</span>

                                            <span>
                                                {new Date(`2000-01-01T${schedule.startTime}`).toLocaleTimeString(
                                                    'en-US',
                                                    { hour: '2-digit', minute: '2-digit', hour12: true }
                                                )}
                                                {' - '}
                                                {new Date(`2000-01-01T${schedule.endTime}`).toLocaleTimeString(
                                                    'en-US',
                                                    { hour: '2-digit', minute: '2-digit', hour12: true }
                                                )}
                                            </span>

                                            <span>{schedule.room || 'No Room'}</span>

                                            <span
                                                className={`schedule-status status-${schedule.status
                                                    ?.toLowerCase()
                                                    .replace(/\s+/g, '-')}`}
                                            >
                                                {schedule.status}
                                            </span>

                                            <div className="weekly-schedule-actions">
                                                <button
                                                    type="button"
                                                    className="doctor-edit-btn"
                                                    onClick={() => {
                                                        setScheduleToEdit(schedule);
                                                        setIsScheduleFormOpen(true);
                                                    }}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    className="doctor-delete-btn"
                                                    onClick={() => handleDeleteSchedule(schedule.id)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    ))}
                </div>

            ) : (
                (() => {
                    const displayedSchedules =
                        activeScheduleView === 'day'
                            ? daySchedules
                            : activeScheduleView === 'department'
                                ? departmentSchedules
                                : doctorSchedules;

                    return displayedSchedules.length === 0 ? (
                        <div className="schedule-empty-state">
                            <div className="schedule-empty-icon">
                                <span className="material-symbols-outlined">
                                    calendar_month
                                </span>
                            </div>

                            <h3>No Doctor Schedules Yet</h3>

                            <p>
                                There are currently no schedules available.
                                Create a new doctor schedule to get started.
                            </p>
                        </div>
                    ) : (
                        <table className="schedule-matrix-table">
                            <thead>
                                <tr>
                                    <th>Doctor</th>
                                    <th>Department</th>
                                    <th>Date</th>
                                    <th>Activity</th>
                                    <th>Start Time</th>
                                    <th>End Time</th>
                                    <th>Room</th>
                                    <th>Status</th>
                                    <th>Edit</th>
                                    <th>Delete</th>
                                </tr>
                            </thead>

                            <tbody>
                                {displayedSchedules.map((schedule) => (
                                    <tr key={schedule.id}>
                                        <td>
                                            Dr. {schedule.doctor?.firstName}{' '}
                                            {schedule.doctor?.lastName}
                                        </td>
                                        <td>{schedule.doctor?.department}</td>
                                        <td>{schedule.scheduleDate}</td>
                                        <td>{schedule.activity}</td>
                                        <td>{schedule.startTime}</td>
                                        <td>{schedule.endTime}</td>
                                        <td>{schedule.room || '-'}</td>
                                        <td>{schedule.status}</td>

                                        <td>
                                            <button
                                                type="button"
                                                className="doctor-edit-btn"
                                                onClick={() => {
                                                    setScheduleToEdit(schedule);
                                                    setIsScheduleFormOpen(true);
                                                }}
                                            >
                                                Edit
                                            </button>
                                        </td>

                                        <td>
                                            <button
                                                type="button"
                                                className="doctor-delete-btn"
                                                onClick={() => handleDeleteSchedule(schedule.id)}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    );
                })()
            )}
        </div>


        <div className="schedule-matrix-footer">
          <span>Showing 4 of 42 specialists</span>
          <span>Use filters to switch between departments</span>
          
          <button type="button">
            <span className="material-symbols-outlined">download</span>
            Export Weekly PDF Roster
          </button>
        </div>

      </section>
      
      {/* Registered Doctors Directory */}
      <section className="registered-doctors-section">
        <div className="appointment-queue-header">
          <div>
            <h2>Registered Doctors</h2>
            <p>Doctor registration directory</p>
          </div>
          <span className="active-appointments-count">
            {registeredDoctors.length} Registered
          </span>
        </div>

        {doctorsLoading ? (
            <p>Loading doctors...</p>
        ) : doctorsError ? (
            <p>{doctorsError}</p>
        ) : registeredDoctors.length === 0 ? (
          <p>No doctors registered yet.</p>
        ) : (
          <div>
            {registeredDoctors.map((doctor) => (
                <div className="registered-doctor-card" key={doctor.id}>

                    <div className="registered-doctor-card-header">
                    <div className="registered-doctor-avatar">
                        <span className="material-symbols-outlined">
                        medical_services
                        </span>
                    </div>

                    <div className="registered-doctor-main-info">
                        <h3>
                        Dr. {doctor.firstName} {doctor.lastName}
                        </h3>
                        <p>{doctor.specialization} · {doctor.department}</p>
                    </div>

                    <span className="doctor-registered-badge">
                        Registered
                    </span>
                    </div>

                    <div className="registered-doctor-details">
                    <div className="registered-doctor-detail">
                        <span className="material-symbols-outlined">mail</span>
                        <div>
                        <small>Email Address</small>
                        <p>{doctor.email}</p>
                        </div>
                    </div>

                    <div className="registered-doctor-detail">
                        <span className="material-symbols-outlined">call</span>
                        <div>
                        <small>Phone Number</small>
                        <p>{doctor.phone}</p>
                        </div>
                    </div>

                    <div className="registered-doctor-detail">
                        <span className="material-symbols-outlined">badge</span>
                        <div>
                        <small>Medical License</small>
                        <p>{doctor.licenseNumber}</p>
                        </div>
                    </div>
                    </div>

                    <div className="registered-doctor-card-actions">
                    <button
                        type="button"
                        className="doctor-edit-btn"
                        onClick={() => {
                        setDoctorToEdit(doctor);
                        setIsRegistrationOpen(true);
                        }}
                    >
                        <span className="material-symbols-outlined">edit</span>
                        Edit Details
                    </button>

                    <button
                        type="button"
                        className="doctor-delete-btn"
                        onClick={() => handleDeleteDoctor(doctor.id)}
                    >
                        <span className="material-symbols-outlined">delete</span>
                        Delete
                    </button>
                    </div>

                </div>
                ))}
          </div>
        )}
      </section>

      
    {/* Live Waiting Queue Dashboard */}
    <section className="live-queue-dashboard">
        <div className="live-queue-header">
            <div className="live-queue-title-group">
                <div className="live-queue-title-icon">
                    <span className="material-symbols-outlined">
                        monitoring
                    </span>
                </div>
                <div>
                    <h2>Live Waiting Queue</h2>
                    <p>Real-time patient check-in and consultation overview</p>
                </div>
            </div>

            <div className="live-queue-date">
                <span className="material-symbols-outlined">
                    calendar_month
                </span>
                {new Date().toLocaleDateString('en-GB')}
                <span className="live-queue-live-dot"></span>
                LIVE
            </div>
        </div>

        <div className="live-queue-cards">
            <div className="live-queue-card waiting">
                <div className="live-queue-card-top">
                    <div className="live-queue-icon">
                        <span className="material-symbols-outlined">
                            groups
                        </span>
                    </div>
                    <span className="live-queue-status-label">
                        Awaiting
                    </span>
                </div>
                <div className="live-queue-card-bottom">
                    <div>
                        <span className="live-queue-label">Waiting Patients</span>
                        <strong>
                            {todayAppointments.filter(
                                (appointment) =>
                                    appointment.checkInTime &&
                                    appointment.status === 'Confirmed'
                            ).length}
                        </strong>
                    </div>
                    <span className="live-queue-card-caption">
                        Patients checked in
                    </span>
                </div>
            </div>

            <div className="live-queue-card in-progress">
                <div className="live-queue-card-top">
                    <div className="live-queue-icon">
                        <span className="material-symbols-outlined">
                            stethoscope
                        </span>
                    </div>
                    <span className="live-queue-status-label">
                        Active
                    </span>
                </div>
                <div className="live-queue-card-bottom">
                    <div>
                        <span className="live-queue-label">In Consultation</span>
                        <strong>
                            {todayAppointments.filter(
                                (appointment) =>
                                    appointment.status === 'In Progress'
                            ).length}
                        </strong>
                    </div>
                    <span className="live-queue-card-caption">
                        Currently consulting
                    </span>
                </div>
            </div>

            <div className="live-queue-card completed">
                <div className="live-queue-card-top">
                    <div className="live-queue-icon">
                        <span className="material-symbols-outlined">
                            task_alt
                        </span>
                    </div>
                    <span className="live-queue-status-label">
                        Finished
                    </span>
                </div>
                <div className="live-queue-card-bottom">
                    <div>
                        <span className="live-queue-label">Completed Patients</span>
                        <strong>
                            {todayAppointments.filter(
                                (appointment) =>
                                    appointment.status === 'Completed'
                            ).length}
                        </strong>
                    </div>
                    <span className="live-queue-card-caption">
                        Consultations completed
                    </span>
                </div>
            </div>

            <div className="live-queue-card next-queue">
                <div className="live-queue-card-top">
                    <div className="live-queue-icon">
                        <span className="material-symbols-outlined">
                            confirmation_number
                        </span>
                    </div>
                    <span className="live-queue-status-label">
                        Upcoming
                    </span>
                </div>
                <div className="live-queue-card-bottom">
                    <div>
                        <span className="live-queue-label">Next Queue Number</span>
                        <strong>
                            {Math.max(
                                0,
                                ...todayAppointments
                                    .map((appointment) => appointment.queueNumber || 0)
                            ) + 1}
                        </strong>
                    </div>
                    <span className="live-queue-card-caption">
                        Next available number
                    </span>
                </div>
            </div>
        </div>
    </section>



      {/* Appointment Queue & Triage Management */}
      <section className="appointment-queue-section">

        <div className="appointment-queue-header">
          <div>
            <h2>Appointment Queue & Triage Management</h2>
            <p>Real-time outpatient reception and priority triage</p>
          </div>

          <div className="queue-header-actions">
            <span className="active-appointments-count">
                {appointments.filter((appointment) => appointment.status !== 'Completed' && appointment.status !== 'Cancelled').length} Active Today
            </span>

            <select
                aria-label="Filter appointments by status"
                value={appointmentStatusFilter}
                onChange={(event) => {
                    setAppointmentStatusFilter(event.target.value);
                    setCurrentPage(1);
                }}
            >
              <option>All Statuses</option>
              <option>Confirmed</option>
              <option>In Progress</option>
              <option>Completed</option>
              <option>Cancelled</option>
            </select>

            <button
                type="button"
                className="queue-refresh-btn"
                onClick={handleRefreshAppointments}
                title="Refresh appointment queue"
            >
              <span className="material-symbols-outlined">refresh</span>
            </button>
          </div>
        </div>

        <div className="appointment-table-scroll">
          <table className="appointment-queue-table">
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Queue No.</th>
                    <th>Check-in Time</th>
                    <th>Patient & MRN</th>
                    <th>Physician & Dept.</th>
                    <th>Visit Type</th>
                    <th>Cabin / Room</th>
                    <th>Status</th>
                    <th>Action</th>
                </tr>
            </thead>

            <tbody>
              {currentAppointments.map((appointment) => (
                <tr key={appointment.id}>
                    <td>
                        {appointment.appointmentDate
                            ? new Date(`${appointment.appointmentDate}T00:00:00`).toLocaleDateString('en-GB')
                            : '-'}
                    </td>

                    <td>{appointment.appointmentTime}</td>

                    <td>{appointment.queueNumber ?? '-'}</td>

                    <td>
                        {appointment.checkInTime
                            ? appointment.checkInTime.slice(0, 5)
                            : '-'}
                    </td>
                    <td>
                        <strong>{appointment.patient?.name}</strong>
                        <small>{appointment.patient?.medicalRecordNumber}</small>
                    </td>
                    <td>
                        <strong>
                            Dr. {appointment.doctor?.firstName} {appointment.doctor?.lastName}
                        </strong>
                        <small>{appointment.doctor?.department}</small>
                    </td>
                    <td>
                        <span className="visit-type routine">
                            {appointment.visitType}
                        </span>
                    </td>
                    <td>{appointment.room}</td>
                    <td>
                        <span className={`appointment-status ${appointment.status.toLowerCase().replace(' ', '-')}`}>
                            {appointment.status}
                        </span>
                    </td>
                    <td>
                        <div className="appointment-action-buttons">
                            {appointment.status !== 'Cancelled' &&
                            appointment.status !== 'Completed' && (
                                <>
                                {appointment.status === 'Confirmed' &&
                                    appointment.appointmentDate === today &&
                                    !appointment.checkInTime && (
                                        <button
                                            type="button"
                                            className="doctor-edit-btn"
                                            onClick={async () => {
                                                try {
                                                    const updatedAppointment = await api.put(
                                                        `/appointments/${appointment.id}/check-in`
                                                    );

                                                    setAppointments((previousAppointments) =>
                                                        previousAppointments.map((item) =>
                                                            item.id === updatedAppointment.id
                                                                ? updatedAppointment
                                                                : item
                                                        )
                                                    );

                                                    alert(
                                                        `Patient checked in successfully! Queue Number: ${updatedAppointment.queueNumber}`
                                                    );
                                                } catch (error) {
                                                    alert(
                                                        error.response?.data?.message ||
                                                        error.message ||
                                                        'Failed to check in patient.'
                                                    );
                                                }
                                            }}
                                        >
                                            Check In
                                        </button>
                                    )}
                                {appointment.status === 'Confirmed' && (
                                    <button
                                        type="button"
                                        className="doctor-edit-btn"
                                        onClick={() =>
                                            handleUpdateAppointmentStatus(appointment, 'In Progress')
                                        }
                                    >
                                        Start
                                    </button>
                                )}

                                {appointment.status === 'In Progress' && (
                                    <button
                                        type="button"
                                        className="doctor-edit-btn"
                                        onClick={() =>
                                            handleUpdateAppointmentStatus(appointment, 'Completed')
                                        }
                                    >
                                        Complete
                                    </button>
                                )}
                                
                                    <button
                                        type="button"
                                        className="doctor-edit-btn"
                                        onClick={() => setAppointmentToReschedule(appointment)}
                                    >
                                        Reschedule
                                    </button>

                                    <button
                                        type="button"
                                        className="doctor-delete-btn"
                                        onClick={async () => {
                                            const confirmed = window.confirm(
                                                'Are you sure you want to cancel this appointment?'
                                            );

                                            if (!confirmed) return;

                                            try {
                                                const updatedAppointment = await api.put(
                                                    `/appointments/${appointment.id}/cancel`
                                                );

                                                setAppointments((previousAppointments) =>
                                                    previousAppointments.map((item) =>
                                                        item.id === updatedAppointment.id
                                                            ? updatedAppointment
                                                            : item
                                                    )
                                                );

                                                alert('Appointment cancelled successfully!');
                                            } catch (error) {
                                                alert(
                                                    error.response?.data?.message ||
                                                    error.message ||
                                                    'Failed to cancel appointment.'
                                                );
                                            }
                                        }}
                                    >
                                        Cancel
                                    </button>
                                </>
                            )}
                        </div>
                    </td>
                </tr>
            ))}
            </tbody>
          </table>
        </div>

        <div className="appointment-queue-footer">
          <span>Showing {filteredAppointments.length === 0 ? 0 : startIndex + 1} to {Math.min(startIndex + appointmentsPerPage, filteredAppointments.length)} of {filteredAppointments.length} scheduled appointments</span>
          <div className="queue-pagination">
            <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((previousPage) => Math.max(previousPage - 1, 1))}
            >
                Prev
            </button>
            {Array.from({ length: totalPages }, (_, index) => (
                <button
                    key={index + 1}
                    type="button"
                    className={currentPage === index + 1 ? 'current-page' : ''}
                    onClick={() => setCurrentPage(index + 1)}
                >
                    {index + 1}
                </button>
            ))}
            <button
                type="button"
                disabled={currentPage === totalPages || totalPages === 0}
                onClick={() => setCurrentPage((previousPage) => Math.min(previousPage + 1, totalPages))}
            >
                Next
            </button>
          </div>
        </div>

      </section>


      {/* Fast Slot Booking */}
      <section className="fast-slot-booking">

        <div className="fast-booking-header">
          <div>
            <h2>
              <span className="material-symbols-outlined">
                event_available
              </span>
              Fast Slot Booking
            </h2>
            <p>Instant check-in and doctor matching</p>
          </div>

          <span className="live-check-badge">LIVE CHECK</span>
        </div>

        <form className="fast-booking-form">

          <div className="booking-field">
            <label>Patient Identifier / MRN</label>
            <div className="booking-input-with-action">
                <input
                    type="text"
                    placeholder="Enter patient name or MRN..."
                    value={fastBookingPatientSearch}
                    onChange={(event) =>
                        setFastBookingPatientSearch(event.target.value)
                    }
                />
              <button type="button">Register New</button>
            </div>
            {fastBookingPatientSearch.trim() &&
                !fastBookingPatientSearch.includes(' (') && (
                <div className="fast-booking-patient-results">
                    {filteredFastBookingPatients.length > 0 ? (
                        filteredFastBookingPatients.map((patient) => (
                            <div
                                key={patient.id}
                                className="fast-booking-patient-result"
                                onClick={() => handleSelectFastBookingPatient(patient)}
                            >
                                <strong>{patient.name}</strong>
                                <span>{patient.medicalRecordNumber}</span>
                            </div>
                        ))
                    ) : (
                        <p>No matching patients found.</p>
                    )}
                </div>
            )}
          </div>

            <div className="booking-field">
                <label>Specialty Department</label>
                <select
                    defaultValue=""
                    onChange={handleFastBookingDepartmentChange}
                >
                    <option value="" disabled>Select Department</option>

                    {[...new Set(
                        registeredDoctors
                            .map((doctor) => doctor.department)
                            .filter(Boolean)
                    )].map((department) => (
                        <option key={department} value={department}>
                            {department}
                        </option>
                    ))}
                </select>
            </div>

            <div className="booking-field">
                <label>Attending Physician</label>
                <select
                    value={fastBookingDoctorId}
                    onChange={(event) => setFastBookingDoctorId(event.target.value)}
                    disabled={!fastBookingDepartment}
                >
                    <option value="" disabled>Select Doctor</option>

                    {filteredFastBookingDoctors.map((doctor) => (
                        <option key={doctor.id} value={doctor.id}>
                            Dr. {doctor.firstName} {doctor.lastName}
                        </option>
                    ))}
                </select>

                <small className="doctor-availability-note">
                    <span></span>
                    {fastBookingDepartment
                        ? `${filteredFastBookingDoctors.length} doctor(s) in this department`
                        : 'Select a department to view available doctors'}
                </small>
            </div>

          <div className="booking-date-time">
            <div className="booking-field">
                <label>Date</label>
                <input
                    type="date"
                    value={fastBookingDate}
                    min={new Date().toLocaleDateString('en-CA')}
                    onChange={(event) => {
                        setFastBookingDate(event.target.value);
                        setFastBookingTime('');
                    }}
                />
            </div>

            <div className="booking-field">
                <label>Time Slot</label>
                <select
                    value={fastBookingTime}
                    onChange={(event) => setFastBookingTime(event.target.value)}
                    disabled={!fastBookingDoctorId || !fastBookingDate}
                >
                    <option value="">Select Time</option>

                    {fastBookingTimeSlots
                        .filter(
                            (slot) =>
                                !bookedFastBookingTimes.some(
                                    (bookedTime) =>
                                        bookedTime?.slice(0, 5) === slot.value
                                )
                        )
                        .map((slot) => (
                            <option key={slot.value} value={slot.value}>
                                {slot.label}
                            </option>
                        ))}
                </select>
            </div>
          </div>

          <div className="booking-field">
            <label>Clinical Priority</label>
            <div className="clinical-priority-options">
              <label className="priority-option routine-priority">
                <input
                  type="radio"
                  name="clinicalPriority"
                  value="routine"
                  defaultChecked
                />
                Routine
              </label>

              <label className="priority-option urgent-priority">
                <input
                  type="radio"
                  name="clinicalPriority"
                  value="urgent"
                />
                Urgent
              </label>

              <label className="priority-option emergency-priority">
                <input
                  type="radio"
                  name="clinicalPriority"
                  value="emergency"
                />
                STAT / Emergency
              </label>
            </div>
          </div>

          <div className="booking-field">
            <label>Visit Symptoms / Clinical Indication</label>
            <textarea
                placeholder="Enter patient symptoms or clinical indication..."
                value={fastBookingSymptoms}
                onChange={(event) => setFastBookingSymptoms(event.target.value)}
            />
          </div>

          <div className="booking-form-actions">
            <button type="reset" className="booking-clear-btn">
              Clear
            </button>

            <button
                type="button"
                className="booking-confirm-btn"
                onClick={handleFastBookingSubmit}
            >
              <span className="material-symbols-outlined">
                print
              </span>
              Confirm & Print Slip
            </button>
          </div>

        </form>

        <div className="doctor-slot-summary">
          <div className="slot-doctor-avatar">DV</div>
          <div>
            <strong>Doctor Availability</strong>
            <small>Doctor details will appear after selection</small>
          </div>
        </div>

      </section>
            {fastBookingSlip && (
                <div className="appointment-slip" id="appointment-slip">
                    <div className="slip-header">
                        <h2>HOSPITAL MANAGEMENT SYSTEM</h2>
                        <h3>APPOINTMENT CONFIRMATION SLIP</h3>
                        <p>Appointment ID: {fastBookingSlip.id}</p>
                    </div>

                    <div className="slip-details">
                        <h4>Patient Details</h4>
                        <p><strong>Name:</strong> {fastBookingSlip.patient?.name}</p>
                        <p><strong>MRN:</strong> {fastBookingSlip.patient?.medicalRecordNumber}</p>

                        <h4>Doctor Details</h4>
                        <p>
                            <strong>Doctor:</strong> Dr. {fastBookingSlip.doctor?.firstName}{' '}
                            {fastBookingSlip.doctor?.lastName}
                        </p>
                        <p><strong>Department:</strong> {fastBookingSlip.doctor?.department}</p>

                        <h4>Appointment Details</h4>
                        <p><strong>Date:</strong> {fastBookingSlip.appointmentDate}</p>
                        <p><strong>Time:</strong> {fastBookingSlip.appointmentTime}</p>
                        <p><strong>Visit Type:</strong> {fastBookingSlip.visitType}</p>
                        <p><strong>Priority:</strong> {fastBookingSlip.priority}</p>
                        <p><strong>Symptoms:</strong> {fastBookingSlip.symptoms || 'Not specified'}</p>
                        <p><strong>Status:</strong> {fastBookingSlip.status}</p>
                    </div>
                </div>
            )}


      {/* Intelligent Doctor Allocation Banner */}
      <section className="doctor-allocation-banner">

        <div className="allocation-banner-content">
          <div className="allocation-eyebrow">
            <span className="material-symbols-outlined">
              verified_user
            </span>
            AUTOMATED HOSPITAL DISPATCH
          </div>

          <h2>
            Intelligent Surgeon & Doctor Allocation Protocol
          </h2>

          <p>
            The medical scheduling engine synchronizes outpatient
            rosters with operating theater availability, alerting
            emergency coordinators 45 minutes prior to shifts.
          </p>

          <div className="allocation-banner-actions">
            <button type="button" className="run-roster-audit-btn">
              Run Auto-Roster Audit
            </button>

            <button type="button" className="view-triage-btn">
              View Triage Protocols
              <span className="material-symbols-outlined">
                arrow_forward
              </span>
            </button>
          </div>
        </div>

        <div className="allocation-banner-image">
          <img
            src="https://images.unsplash.com/photo-1551076805-e1869033e561?w=800"
            alt="Hospital clinical team working together"
          />

          <div className="allocation-image-caption">
            <span>St. Jude Central Wing B</span>
            <span>
              <i></i>
              Live Feed
            </span>
          </div>
        </div>

      </section>




  

    </div>
  );
}

export default Doctors;

