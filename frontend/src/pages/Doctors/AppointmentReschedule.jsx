
import React, { useState } from 'react';
import './AppointmentReschedule.css';

function AppointmentReschedule({ appointment, onClose, onSave }) {
    const [newDate, setNewDate] = useState(appointment.appointmentDate);
    const [newTime, setNewTime] = useState(
        appointment.appointmentTime?.slice(0, 5) || ''
    );

    const handleSubmit = (event) => {
        event.preventDefault();

        if (!newDate || !newTime) {
            alert('Please select a date and time.');
            return;
        }

        onSave({
            newDate,
            newTime: `${newTime}:00`
        });
    };

    return (
        <div className="reschedule-modal-overlay">
            <div className="reschedule-modal">
                <div className="reschedule-modal-header">
                    <div>
                        <span>APPOINTMENT MANAGEMENT</span>
                        <h2>Reschedule Appointment</h2>
                        <p>
                            Change the appointment date and time.
                        </p>
                    </div>

                    <button type="button" onClick={onClose}>
                        ×
                    </button>
                </div>

                <div className="reschedule-patient-info">
                    <p>
                        <strong>Patient:</strong>{' '}
                        {appointment.patient?.name}
                    </p>
                    <p>
                        <strong>Doctor:</strong>{' '}
                        Dr. {appointment.doctor?.firstName}{' '}
                        {appointment.doctor?.lastName}
                    </p>
                    <p>
                        <strong>Current Date:</strong>{' '}
                        {appointment.appointmentDate}
                    </p>
                    <p>
                        <strong>Current Time:</strong>{' '}
                        {appointment.appointmentTime}
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="reschedule-form-fields">
                        <div>
                            <label>New Appointment Date</label>
                            <input
                                type="date"
                                value={newDate}
                                min={new Date().toLocaleDateString('en-CA')}
                                onChange={(event) =>
                                    setNewDate(event.target.value)
                                }
                                required
                            />
                        </div>

                        <div>
                            <label>New Appointment Time</label>
                            <input
                                type="time"
                                value={newTime}
                                onChange={(event) =>
                                    setNewTime(event.target.value)
                                }
                                required
                            />
                        </div>
                    </div>

                    <div className="reschedule-modal-actions">
                        <button
                            type="button"
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                        <button type="submit">
                            Save New Schedule
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default AppointmentReschedule;
