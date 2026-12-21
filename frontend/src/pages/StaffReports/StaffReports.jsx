import React, { useState, useEffect } from 'react'
import './StaffReports.css'
import EnterpriseAnalytics from './EnterpriseAnalytics'



function StaffReports() {
    const [activeTab, setActiveTab] = useState('roster')
    const [activeShift, setActiveShift] = useState('A')
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedDepartment, setSelectedDepartment] = useState('All Departments')
    const [departments, setDepartments] = useState([])
    const [departmentRecords, setDepartmentRecords] = useState([])
    const [isDepartmentModalOpen, setIsDepartmentModalOpen] = useState(false)
    const [isEditDepartment, setIsEditDepartment] = useState(false)
    const [originalDepartmentName, setOriginalDepartmentName] = useState('')
    const [isDeleteDepartmentModalOpen, setIsDeleteDepartmentModalOpen] = useState(false)
    const [selectedDepartmentToDelete, setSelectedDepartmentToDelete] = useState('')

    const [departmentForm, setDepartmentForm] = useState({
        name: '',
        head: '',
        location: '',
        contact: '',
    })
    const [departmentDetails, setDepartmentDetails] = useState({})
    const [isStaffModalOpen, setIsStaffModalOpen] = useState(false)
    
    const [registeredStaff, setRegisteredStaff] = useState([])
    const [selectedStaff, setSelectedStaff] = useState(null)

    useEffect(() => {
        const fetchStaffData = async () => {
            try {
                const [staffResponse, doctorResponse, attendanceResponse, leaveResponse, departmentResponse] = await Promise.all([
                    fetch('http://localhost:8080/api/staff'),
                    fetch('http://localhost:8080/api/doctors'),
                    fetch('http://localhost:8080/api/attendance'),
                    fetch('http://localhost:8080/api/leave-requests'),
                    fetch('http://localhost:8080/api/departments')
                ])

                if (!staffResponse.ok || !doctorResponse.ok || !attendanceResponse.ok || !leaveResponse.ok || !departmentResponse.ok) {
                    throw new Error('Failed to fetch staff, doctors or attendance')
                }

                const staffData = await staffResponse.json()
                const doctorData = await doctorResponse.json()
                const attendanceData = await attendanceResponse.json()
                const leaveData = await leaveResponse.json()
                const departmentData = await departmentResponse.json()

                const formattedStaff = staffData.map(staff => ({
                    id: `EMP-${staff.id}`,
                    initials: `${staff.firstName[0]}${staff.lastName[0]}`.toUpperCase(),
                    name: `${staff.firstName} ${staff.lastName}`,
                    role: staff.role,
                    department: staff.department,
                    email: staff.email,
                    phone: staff.phone,
                    status: staff.status,
                    shifts: ['Not Assigned', 'Not Assigned', 'Not Assigned', 'Not Assigned', 'Not Assigned'],
                    color: 'teal'
                }))

                
                const formattedDoctors = doctorData.map(doctor => ({
                    id: `DOC-${doctor.id}`,
                    initials: `${doctor.firstName[0]}${doctor.lastName[0]}`.toUpperCase(),
                    name: `Dr. ${doctor.firstName} ${doctor.lastName}`,
                    role: doctor.specialization,
                    department: doctor.department,
                    email: doctor.email,
                    phone: doctor.phone,
                    status: 'ACTIVE',
                    shifts: [
                        'Not Assigned',
                        'Not Assigned',
                        'Not Assigned',
                        'Not Assigned',
                        'Not Assigned'
                    ],
                    color: 'navy'
                }))

                const formattedAttendance = attendanceData.map(record => ({
                    ...record,
                    name: record.staffName,
                    checkIn: record.checkIn ? record.checkIn.slice(0, 5) : '',
                    checkOut: record.checkOut ? record.checkOut.slice(0, 5) : ''
                }))

                setAttendanceRecords(formattedAttendance)
                setLeaveRequests(leaveData)
                setDepartmentRecords(departmentData)
                setDepartments(departmentData.map(department => department.name))


                const allStaff = [...formattedDoctors, ...formattedStaff]
                setRegisteredStaff(allStaff)
                setSelectedStaff(allStaff[0] || null)

            } catch (error) {
                console.error('Staff fetch error:', error)
            }
        }

        fetchStaffData()
    }, [])

    const [attendanceRecords, setAttendanceRecords] = useState([])
    const [attendanceDateFilter, setAttendanceDateFilter] = useState(
        new Date().toLocaleDateString('en-CA')
    )
    const [leaveRequests, setLeaveRequests] = useState([])

    const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false)

    const [leaveForm, setLeaveForm] = useState({
        staffName: '',
        department: '',
        leaveType: 'Annual Leave',
        startDate: '',
        endDate: '',
        reason: ''
    })
    
    const [staffNotification, setStaffNotification] = useState({
        type: '',
        message: '',
    })

    const [staffForm, setStaffForm] = useState({
        name: '',
        role: '',
        department: '',
        email: '',
        phone: '',
    })

    const filteredStaff = registeredStaff.filter(staff => {
        const matchesSearch =
            staff.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            staff.department.toLowerCase().includes(searchTerm.toLowerCase())

        const matchesDepartment =
            selectedDepartment === 'All Departments' ||
            staff.department === selectedDepartment

        return matchesSearch && matchesDepartment
    })

    const handleSelectStaff = (staff) => {
        setSelectedStaff(staff)
    }

    const filteredAttendanceRecords = attendanceRecords.filter(record => {
        const matchesSearch =
            record.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            record.department.toLowerCase().includes(searchTerm.toLowerCase())

        const matchesDepartment =
            selectedDepartment === 'All Departments' ||
            record.department === selectedDepartment

        const matchesDate =
            !attendanceDateFilter || record.date === attendanceDateFilter

        return matchesSearch && matchesDepartment && matchesDate
    })

    const handleStaffSubmit = async (e) => {
        e.preventDefault()

        if (
            !staffForm.name.trim() ||
            !staffForm.role.trim() ||
            !staffForm.department ||
            !staffForm.email.trim() ||
            !staffForm.phone.trim()
        ) {
            setStaffNotification({
                type: 'error',
                message: 'Please fill in all required fields.',
            })
            return
        }

        const nameParts = staffForm.name.trim().split(/\s+/)

        if (nameParts.length < 2) {
            setStaffNotification({
                type: 'error',
                message: 'Please enter first name and last name.',
            })
            return
        }

        const newStaffData = {
            firstName: nameParts[0],
            lastName: nameParts.slice(1).join(' '),
            email: staffForm.email.trim(),
            phone: staffForm.phone.trim(),
            gender: 'Not Specified',
            role: staffForm.role.trim(),
            department: staffForm.department,
            qualification: '',
            experience: 0,
            employmentType: 'FULL_TIME',
            address: ''
        }

        try {
            const response = await fetch('http://localhost:8080/api/staff', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newStaffData)
            })

            if (!response.ok) {
                const errorData = await response.json().catch(() => null)
                throw new Error(errorData?.message || 'Staff registration failed.')
            }

            const savedStaff = await response.json()

            const formattedStaff = {
                id: `EMP-${savedStaff.id}`,
                initials: `${savedStaff.firstName[0]}${savedStaff.lastName[0]}`.toUpperCase(),
                name: `${savedStaff.firstName} ${savedStaff.lastName}`,
                role: savedStaff.role,
                department: savedStaff.department,
                email: savedStaff.email,
                phone: savedStaff.phone,
                status: savedStaff.status,
                shifts: [
                    'Not Assigned',
                    'Not Assigned',
                    'Not Assigned',
                    'Not Assigned',
                    'Not Assigned'
                ],
                color: 'teal'
            }

            setRegisteredStaff(previous => [...previous, formattedStaff])

            setStaffForm({
                name: '',
                role: '',
                department: '',
                email: '',
                phone: '',
            })

            setIsStaffModalOpen(false)

            setStaffNotification({
                type: 'success',
                message: `${formattedStaff.name} has been registered successfully!`
            })

        } catch (error) {
            setStaffNotification({
                type: 'error',
                message: error.message
            })
        }
    }

    const handleAttendanceAction = (staff) => {
        const today = new Date().toLocaleDateString('en-CA')
        const numericStaffId = Number(staff.id.split('-')[1])

        const existingRecord = attendanceRecords.find(
            record => Number(record.staffId) === numericStaffId && record.date === today
        )

        if (!existingRecord) {
            const handleCheckIn = async () => {
                try {
                    const now = new Date()
                    const checkInTime = now.toLocaleTimeString('en-GB', {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                    })

                    const response = await fetch('http://localhost:8080/api/attendance', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            staffId: numericStaffId,
                            staffName: staff.name,
                            department: staff.department,
                            date: today,
                            checkIn: checkInTime,
                            checkOut: null,
                            status: 'Present'
                        })
                    })

                    if (!response.ok) {
                        throw new Error('Failed to save attendance')
                    }

                    const savedRecord = await response.json()

                    setAttendanceRecords(previous => [
                        ...previous,
                        {
                            ...savedRecord,
                            name: savedRecord.staffName,
                            checkIn: savedRecord.checkIn?.slice(0, 5) || '',
                            checkOut: savedRecord.checkOut?.slice(0, 5) || ''
                        }
                    ])

                    setStaffNotification({
                        type: 'success',
                        message: `${staff.name} checked in successfully!`
                    })
                } catch (error) {
                    console.error('Check-in error:', error)
                    setStaffNotification({
                        type: 'error',
                        message: 'Failed to save check-in.'
                    })
                }
            }

            handleCheckIn()

            
        } else if (!existingRecord.checkOut) {
            const handleCheckOut = async () => {
                try {
                    const now = new Date()
                    const checkOutTime = now.toLocaleTimeString('en-GB', {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                    })

                    const response = await fetch(
                        `http://localhost:8080/api/attendance/${existingRecord.id}`,
                        {
                            method: 'PUT',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                                ...existingRecord,
                                staffId: numericStaffId,
                                staffName: staff.name,
                                checkOut: checkOutTime
                            })
                        }
                    )

                    if (!response.ok) {
                        throw new Error('Failed to update attendance')
                    }

                    const updatedRecord = await response.json()

                    setAttendanceRecords(previous =>
                        previous.map(record =>
                            record.id === existingRecord.id
                                ? {
                                    ...updatedRecord,
                                    name: updatedRecord.staffName,
                                    checkIn: updatedRecord.checkIn?.slice(0, 5) || '',
                                    checkOut: updatedRecord.checkOut?.slice(0, 5) || ''
                                }
                                : record
                        )
                    )

                    setStaffNotification({
                        type: 'success',
                        message: `${staff.name} checked out successfully!`
                    })
                } catch (error) {
                    console.error('Check-out error:', error)
                    setStaffNotification({
                        type: 'error',
                        message: 'Failed to save check-out.'
                    })
                }
            }

            handleCheckOut()

            
        } else {
            setStaffNotification({
                type: 'error',
                message: 'Attendance is already completed for today.',
            })
        }

        setTimeout(() => {
            setStaffNotification({ type: '', message: '' })
        }, 4000)
    }

    const handleLeaveSubmit = async (e) => {
        e.preventDefault()

        if (
            !leaveForm.staffName ||
            !leaveForm.department ||
            !leaveForm.startDate ||
            !leaveForm.endDate ||
            !leaveForm.reason.trim()
        ) {
            setStaffNotification({
                type: 'error',
                message: 'Please fill in all leave request fields.'
            })
            return
        }

        if (leaveForm.endDate < leaveForm.startDate) {
            setStaffNotification({
                type: 'error',
                message: 'End date cannot be before start date.'
            })
            return
        }

        const selectedStaff = registeredStaff.find(
            staff => staff.name === leaveForm.staffName
        )

        const newRequest = {
            staffId: Number(selectedStaff?.id.split('-')[1]),
            staffName: leaveForm.staffName,
            department: leaveForm.department,
            leaveType: leaveForm.leaveType,
            startDate: leaveForm.startDate,
            endDate: leaveForm.endDate,
            reason: leaveForm.reason
        }

        try {
            const response = await fetch('http://localhost:8080/api/leave-requests', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newRequest)
            })

            if (!response.ok) {
                throw new Error('Failed to submit leave request')
            }

            const savedRequest = await response.json()
            setLeaveRequests(prev => [savedRequest, ...prev])

        } catch (error) {
            console.error('Leave submission error:', error)

            setStaffNotification({
                type: 'error',
                message: 'Failed to submit leave request.'
            })
            return
        }
        setLeaveForm({
            staffName: '',
            department: '',
            leaveType: 'Annual Leave',
            startDate: '',
            endDate: '',
            reason: ''
        })
        setIsLeaveModalOpen(false)

        setStaffNotification({
            type: 'success',
            message: 'Leave request submitted successfully!'
        })
    }

    const handleLeaveStatus = async (id, newStatus) => {
        try {
            const response = await fetch(
                `http://localhost:8080/api/leave-requests/${id}/status`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        status: newStatus
                    })
                }
            )

            if (!response.ok) {
                throw new Error('Failed to update leave status')
            }

            const updatedRequest = await response.json()

            setLeaveRequests(prev =>
                prev.map(request =>
                    request.id === id ? updatedRequest : request
                )
            )

        } catch (error) {
            console.error('Leave status update error:', error)

            setStaffNotification({
                type: 'error',
                message: 'Failed to update leave status.'
            })
            return
        }

        setStaffNotification({
            type: 'success',
            message: `Leave request ${newStatus.toLowerCase()} successfully!`
        })
    }


    const handleExportDepartmentReport = () => {
        const allStaff = registeredStaff

        const rows = [
            ['Department', 'Total Staff', 'Present', 'Absent'],
            ...departments.map(department => {
                const departmentStaff = allStaff.filter(
                    staff => staff.department === department
                )

                const departmentAttendance = attendanceRecords.filter(
                    record => record.department === department
                )

                return [
                    department,
                    departmentStaff.length,
                    departmentAttendance.filter(r => r.status === 'Present').length,
                    departmentAttendance.filter(r => r.status === 'Absent').length
                ]
            })
        ]

        const csvContent = rows
            .map(row => row.map(value =>
                `"${String(value).replace(/"/g, '""')}"`
            ).join(','))
            .join('\n')

        const blob = new Blob(
            ['\uFEFF' + csvContent],
            { type: 'text/csv;charset=utf-8;' }
        )

        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')

        link.href = url
        link.download = 'hospital-department-workforce-report.csv'

        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)

        URL.revokeObjectURL(url)
    }


    const handleAddDepartment = (departmentName) => {
        const name = departmentName.trim()

        if (!name) {
            setStaffNotification({
                type: 'error',
                message: 'Please enter a department name.',
            })
            return false
        }

        const alreadyExists = departments.some(
            department => department.toLowerCase() === name.toLowerCase()
        )

        if (alreadyExists) {
            setStaffNotification({
                type: 'error',
                message: 'This department already exists.',
            })
            return false
        }

        setDepartments(previous => [...previous, name])

        setStaffNotification({
            type: 'success',
            message: `${name} department added successfully!`,
        })

        setTimeout(() => {
            setStaffNotification({ type: '', message: '' })
        }, 4000)

        return true
    }

    
    const handleDepartmentSubmit = async (e) => {
        e.preventDefault()

        const name = departmentForm.name.trim()

        if (!name) {
            setStaffNotification({
                type: 'error',
                message: 'Please enter a department name.',
            })
            return
        }

        const duplicate = departments.some(department =>
            department.toLowerCase() === name.toLowerCase() &&
            (!isEditDepartment || department !== originalDepartmentName)
        )

        if (duplicate) {
            setStaffNotification({
                type: 'error',
                message: 'This department already exists.',
            })
            return
        }

        try {
            const existingDepartment = departmentRecords.find(
                department => department.name === originalDepartmentName
            )

            const response = await fetch(
                isEditDepartment
                    ? `http://localhost:8080/api/departments/${existingDepartment.id}`
                    : 'http://localhost:8080/api/departments',
                {
                    method: isEditDepartment ? 'PUT' : 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        name,
                        head: departmentForm.head,
                        location: departmentForm.location,
                        contact: departmentForm.contact,
                    }),
                }
            )

            if (!response.ok) {
                throw new Error('Failed to save department')
            }

            const savedDepartment = await response.json()

            const updatedRecords = isEditDepartment
                ? departmentRecords.map(department =>
                    department.id === savedDepartment.id
                        ? savedDepartment
                        : department
                )
                : [...departmentRecords, savedDepartment]

            setDepartmentRecords(updatedRecords)
            setDepartments(updatedRecords.map(department => department.name))

            setStaffNotification({
                type: 'success',
                message: `${name} department ${isEditDepartment ? 'updated' : 'added'} successfully!`,
            })

            setDepartmentForm({
                name: '',
                head: '',
                location: '',
                contact: '',
            })

            setIsDepartmentModalOpen(false)
            setIsEditDepartment(false)
            setOriginalDepartmentName('')

        } catch (error) {
            setStaffNotification({
                type: 'error',
                message: error.message,
            })
        }

        setTimeout(() => {
            setStaffNotification({ type: '', message: '' })
        }, 4000)
    }


    
    const handleConfirmDepartmentDelete = async () => {
        if (!selectedDepartmentToDelete) return

        const departmentName = selectedDepartmentToDelete

        try {
            const department = departmentRecords.find(
                item => item.name === departmentName
            )

            if (!department) {
                throw new Error('Department not found')
            }

            const response = await fetch(
                `http://localhost:8080/api/departments/${department.id}`,
                {
                    method: 'DELETE',
                }
            )

            if (!response.ok) {
                throw new Error('Failed to delete department')
            }

            const updatedRecords = departmentRecords.filter(
                item => item.id !== department.id
            )

            setDepartmentRecords(updatedRecords)
            setDepartments(updatedRecords.map(item => item.name))

            setIsDeleteDepartmentModalOpen(false)
            setSelectedDepartmentToDelete('')

            setStaffNotification({
                type: 'success',
                message: `${departmentName} department deleted successfully!`,
            })

        } catch (error) {
            setStaffNotification({
                type: 'error',
                message: error.message,
            })
        }

        setTimeout(() => {
            setStaffNotification({ type: '', message: '' })
        }, 4000)
    }


    return ( 
        <div className="staff-reports-page">

            {staffNotification.message && (
                <div className={`staff-notification ${staffNotification.type}`}>
                    <span className="material-symbols-outlined">
                        {staffNotification.type === 'success'
                            ? 'check_circle'
                            : 'error'}
                    </span>

                    <div className="staff-notification-content">
                        <strong>
                            {staffNotification.type === 'error'
                                ? 'Operation Failed!'
                                : staffNotification.message.includes('deleted successfully')
                                    ? 'Department Deleted Successfully!'
                                    : staffNotification.message.includes('department added successfully')
                                        ? 'Department Added Successfully!'
                                        : staffNotification.message.includes('leave request submitted')
                                            ? 'Leave Request Submitted!'
                                            : 'Registration Successful!'}
                        </strong>
                        <p>{staffNotification.message}</p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setStaffNotification({
                            type: '',
                            message: '',
                        })}
                    >
                        ×
                    </button>
                </div>
            )}

            <div className="staff-page-header">
                <div>
                    <div className="staff-breadcrumb">
                        Hospital Operations &nbsp; › &nbsp; Human Resources
                        &nbsp; › &nbsp; Staff Rostering
                    </div>

                    <h1>Staff Management & Clinical Rostering</h1>

                    <p>
                        Hospital workforce directory, shift roster allocation,
                        real-time biometric attendance, and credential compliance
                        tracking across all acute wards.
                    </p>
                </div>

                <div className="staff-header-actions">
                    <button className="staff-secondary-btn">
                        <span className="material-symbols-outlined">download</span>
                        Export Roster
                    </button>

                    <button className="staff-teal-btn">
                        <span className="material-symbols-outlined">emergency</span>
                        Emergency OT Dispatch
                    </button>

                    <button
                        className="staff-primary-btn"
                        onClick={() => setIsStaffModalOpen(true)}
                    >
                        <span className="material-symbols-outlined">person_add</span>
                        Onboard New Staff
                    </button>
                </div>
            </div>

            <div className="staff-metrics-grid">

                <div className="staff-metric-card navy-accent">
                    <span className="metric-label">TOTAL ACTIVE WORKFORCE</span>
                    <h2>{registeredStaff.length} <small>Headcount</small></h2>
                    <div className="metric-details">
                        <span>Doctors: <b>{registeredStaff.filter(staff => staff.id.startsWith('DOC-')).length}</b></span>
                        <span>Nurses: <b>{registeredStaff.filter(staff => staff.role?.toLowerCase().includes('nurse')).length}</b></span>
                        <span>Allied: <b>{registeredStaff.filter(staff => !staff.id.startsWith('DOC-') && !staff.role?.toLowerCase().includes('nurse') && !['admin', 'administrator'].includes(staff.role?.toLowerCase())).length}</b></span>
                        <span>Ops/Admin: <b>{registeredStaff.filter(staff => ['admin', 'administrator'].includes(staff.role?.toLowerCase())).length}</b></span>
                    </div>
                </div>

                <div className="staff-metric-card teal-accent">
                    <span className="metric-label">SHIFT A (MORNING) COVERAGE</span>
                    <h2>{registeredStaff.length} <small>Staff Registered</small></h2>
                    <div className="staff-progress">
                        <span style={{ width: '96%' }}></span>
                    </div>
                    <p className="metric-warning">ICU & ED Under-staffed</p>
                </div>

                <div className="staff-metric-card cyan-accent">
                    <span className="metric-label">REGISTERED STAFF OVERVIEW</span>
                    <h2>{registeredStaff.length} <small>Registered Staff</small></h2>
                    <div className="attendance-breakdown">
                        <span>{registeredStaff.filter(staff => staff.status === 'ACTIVE').length} <small>Active</small></span>
                        <span>{registeredStaff.filter(staff => staff.status !== 'ACTIVE').length} <small>Inactive</small></span>
                    </div>
                </div>

                <div className="staff-metric-card navy-accent">
                    <span className="metric-label">CREDENTIAL & LICENSURE</span>
                    <h2>Not Tracked <small>License Status</small></h2>
                    <div className="credential-warning">
                        <span className="material-symbols-outlined">info</span>
                        License expiry tracking is not configured yet
                    </div>
                </div>

            </div>

            {isStaffModalOpen && (
                <div className="staff-modal-overlay">
                    <div className="staff-modal">
                        <div className="staff-modal-header">
                            <div>
                                <h2>Register New Staff</h2>
                                <p>Add a new employee to the hospital workforce.</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsStaffModalOpen(false)}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleStaffSubmit}>
                            <label>Full Name *</label>
                            <input
                                type="text"
                                value={staffForm.name}
                                onChange={e => setStaffForm({...staffForm, name: e.target.value})}
                                placeholder="Enter full name"
                                required
                            />

                            <label>Job Role *</label>
                            <input
                                type="text"
                                value={staffForm.role}
                                onChange={e => setStaffForm({...staffForm, role: e.target.value})}
                                placeholder="e.g. Staff Nurse"
                                required
                            />

                            <label>Department *</label>
                            <select
                                value={staffForm.department}
                                onChange={e => setStaffForm({...staffForm, department: e.target.value})}
                                required
                            >
                                <option value="">Select Department</option>
                                {departments.map(department => (
                                    <option key={department} value={department}>
                                        {department}
                                    </option>
                                ))}
                            </select>

                            <label>Email Address</label>
                            <input
                                type="email"
                                value={staffForm.email}
                                onChange={e => setStaffForm({...staffForm, email: e.target.value})}
                                placeholder="Enter email address"
                            />

                            <label>Phone Number</label>
                            <input
                                type="tel"
                                value={staffForm.phone}
                                onChange={e => setStaffForm({...staffForm, phone: e.target.value})}
                                placeholder="Enter phone number"
                            />

                            <div className="staff-modal-actions">
                                <button
                                    type="button"
                                    className="staff-cancel-btn"
                                    onClick={() => setIsStaffModalOpen(false)}
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="staff-primary-btn">
                                    Register Staff
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {isDepartmentModalOpen && (
                <div className="staff-modal-overlay">
                    <div className="staff-modal">
                        <div className="staff-modal-header">
                            <div>
                                <h2>Add New Department</h2>
                                <p>Enter the department information below.</p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setIsDepartmentModalOpen(false)}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleDepartmentSubmit}>
                            <label>Department Name *</label>
                            <input
                                type="text"
                                value={departmentForm.name}
                                onChange={e => setDepartmentForm({
                                    ...departmentForm,
                                    name: e.target.value,
                                })}
                                placeholder="Enter department name"
                                required
                            />

                            <label>Department Head</label>
                            <input
                                type="text"
                                value={departmentForm.head}
                                onChange={e => setDepartmentForm({
                                    ...departmentForm,
                                    head: e.target.value,
                                })}
                                placeholder="Enter department head"
                            />

                            <label>Department Location</label>
                            <input
                                type="text"
                                value={departmentForm.location}
                                onChange={e => setDepartmentForm({
                                    ...departmentForm,
                                    location: e.target.value,
                                })}
                                placeholder="Enter location"
                            />

                            <label>Contact Number</label>
                            <input
                                type="tel"
                                value={departmentForm.contact}
                                onChange={e => setDepartmentForm({
                                    ...departmentForm,
                                    contact: e.target.value,
                                })}
                                placeholder="Enter contact number"
                            />

                            <div className="staff-modal-actions">
                                <button
                                    type="button"
                                    className="staff-cancel-btn"
                                    onClick={() => setIsDepartmentModalOpen(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="staff-primary-btn"
                                >
                                    Save Department
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {isDeleteDepartmentModalOpen && (
                <div className="staff-modal-overlay">
                    <div className="staff-modal staff-delete-modal">
                        <div className="staff-delete-icon">
                            <span className="material-symbols-outlined">
                                warning
                            </span>
                        </div>

                        <div className="staff-delete-content">
                            <h2>Delete Department?</h2>
                            <p>
                                Are you sure you want to delete
                                <strong> {selectedDepartmentToDelete}</strong>?
                                This action cannot be undone.
                            </p>
                        </div>

                        <div className="staff-modal-actions">
                            <button
                                type="button"
                                className="staff-cancel-btn"
                                onClick={() => {
                                    setIsDeleteDepartmentModalOpen(false)
                                    setSelectedDepartmentToDelete('')
                                }}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="staff-confirm-delete-btn"
                                onClick={handleConfirmDepartmentDelete}
                            >
                                Delete Department
                            </button>
                        </div>
                    </div>
                </div>
            )}

            

            <div className="staff-main-grid">

                <div className="staff-main-column">

                    <div className="staff-workspace">

                        <div className="staff-tabs">
                            <button
                                className={activeTab === 'roster' ? 'active' : ''}
                                onClick={() => setActiveTab('roster')}
                            >
                                Active Roster Matrix
                            </button>

                            <button
                                className={activeTab === 'directory' ? 'active' : ''}
                                onClick={() => setActiveTab('directory')}
                            >
                                Staff Directory ({registeredStaff.length})
                            </button>

                            <button
                                className={activeTab === 'departments' ? 'active' : ''}
                                onClick={() => setActiveTab('departments')}
                            >
                                Department Management
                            </button>

                            <button
                                className={activeTab === 'attendance' ? 'active' : ''}
                                onClick={() => setActiveTab('attendance')}
                            >
                                Attendance & Timesheets
                            </button>

                            <button
                                className={activeTab === 'leave' ? 'active' : ''}
                                onClick={() => setActiveTab('leave')}
                            >
                                Leave & Absence
                            </button>

                            <button
                                className={activeTab === 'reports' ? 'active' : ''}
                                onClick={() => setActiveTab('reports')}
                            >
                                Reports & Analytics
                            </button>
                        </div>

                        <div className="staff-filter-bar">

                            {['A', 'B', 'C'].map(shift => (
                                <button
                                    key={shift}
                                    className={activeShift === shift ? 'active' : ''}
                                    onClick={() => setActiveShift(shift)}
                                >
                                    Shift {shift}
                                    {shift === 'A' && ' (07:00–15:30)'}
                                    {shift === 'B' && ' (15:00–23:30)'}
                                    {shift === 'C' && ' (23:00–07:30)'}
                                </button>
                            ))}

                        </div>

                        <div className="staff-search-row">

                            <select
                                value={selectedDepartment}
                                onChange={e => setSelectedDepartment(e.target.value)}
                            >
                                <option>All Departments</option>
                                {departments.map(department => (
                                    <option key={department} value={department}>
                                        {department}
                                    </option>
                                ))}
                            </select>

                            <input
                                type="text"
                                placeholder="Search staff or department..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />

                            {activeTab === 'attendance' && (
                                <div className="staff-attendance-date-filter">
                                    <label htmlFor="attendance-date">
                                        <span className="material-symbols-outlined">calendar_month</span>
                                        Attendance Date
                                    </label>

                                    <input
                                        type="date"
                                        id="attendance-date"
                                        value={attendanceDateFilter}
                                        onChange={(e) => setAttendanceDateFilter(e.target.value)}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setAttendanceDateFilter('')}
                                    >
                                        Clear Date
                                    </button>
                                </div>
                            )}

                        </div>

                        {activeTab === 'departments' && (
                            <div className="staff-directory">
                                <div className="staff-section-heading">
                                    <div>
                                        <h3>Department Management</h3>
                                        <p>Manage hospital departments and their availability.</p>
                                    </div>

                                    <button
                                        type="button"
                                        className="staff-primary-btn"
                                        onClick={() => setIsDepartmentModalOpen(true)}
                                    >
                                        <span className="material-symbols-outlined">add</span>
                                        Add Department
                                    </button>
                                </div>

                                <div className="staff-department-grid">
                                    {departmentRecords.map((department, index) => (
                                        <div className="staff-department-card" key={department}>
                                            <div className="staff-department-icon">
                                                <span className="material-symbols-outlined">business</span>
                                            </div>

                                            <div className="staff-department-info">
                                                <h4>{department.name}</h4>

                                                {department.head && (
                                                    <p>
                                                        <strong>Department Head:</strong> {department.head}
                                                    </p>
                                                )}

                                                {department.location && (
                                                    <p>
                                                        <strong>Location:</strong> {department.location}
                                                    </p>
                                                )}

                                                {department.contact && (
                                                    <p>
                                                        <strong>Contact:</strong> {department.contact}
                                                    </p>
                                                )}
                                                <p>
                                                    {registeredStaff.filter(
                                                        staff => staff.department === department
                                                    ).length} Staff Members
                                                </p>
                                            </div>

                                            <button
                                                type="button"
                                                className="staff-department-edit"
                                                title="Edit Department"
                                                onClick={() => {
                                                    setIsEditDepartment(true)
                                                    setOriginalDepartmentName(department.name)

                                                    setDepartmentForm({
                                                        name: department.name,
                                                        head: department.head || '',
                                                        location: department.location || '',
                                                        contact: department.contact || '',
                                                    })

                                                    setIsDepartmentModalOpen(true)
                                                }}
                                            >
                                                <span className="material-symbols-outlined">edit</span>
                                            </button>

                                            <button
                                                type="button"
                                                className="staff-department-delete"
                                                title="Delete Department"
                                                onClick={() => {
                                                    setSelectedDepartmentToDelete(department.name)
                                                    setIsDeleteDepartmentModalOpen(true)
                                                }}
                                            >
                                                <span className="material-symbols-outlined">delete</span>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeTab === 'roster' && (
                            <div className="staff-roster-section">

                                <div className="roster-heading">
                                    <h3>Weekly Ward Roster Matrix</h3>
                                    <span>Cycle: Mon Oct 21 – Sun Oct 27, 2024</span>
                                </div>

                                <div className="staff-table-wrapper">
                                    <table className="staff-roster-table">
                                        <thead>
                                            <tr>
                                                <th>STAFF MEMBER & DEPARTMENT</th>
                                                <th>MON 21</th>
                                                <th>TUE 22</th>
                                                <th>WED 23</th>
                                                <th>THU 24</th>
                                                <th>FRI 25</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {filteredStaff.map(staff => (
                                                <tr
                                                    key={staff.id}
                                                    onClick={() => handleSelectStaff(staff)}
                                                    style={{ cursor: 'pointer' }}
                                                >
                                                    <td>
                                                        <div className="staff-identity">
                                                            <span className={`staff-avatar ${staff.color}`}>
                                                                {staff.initials}
                                                            </span>
                                                            <div>
                                                                <strong>{staff.name}</strong>
                                                                <small>{staff.role} • {staff.department}</small>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    {staff.shifts.map((shift, index) => (
                                                        <td key={index}>
                                                            <span className={`shift-badge ${shift.includes('Off') ? 'off' : shift.includes('Night') || shift.includes('On-Call') ? 'night' : shift.includes('Morning') ? 'morning' : 'other'}`}>
                                                                {shift}
                                                            </span>
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="roster-footer">
                                    <span>Showing {filteredStaff.length} of {registeredStaff.length} total records</span>
                                </div>

                            </div>
                        )}

                        {activeTab === 'directory' && (
                            <div className="staff-directory">
                                <div className="staff-section-heading">
                                    <div>
                                        <h3>Staff Directory</h3>
                                        <p>View hospital employees and their details.</p>
                                    </div>
                                    <span>{filteredStaff.length} Staff Members</span>
                                </div>

                                <div className="staff-directory-table-wrapper">
                                    <table className="staff-directory-table">
                                        <thead>
                                            <tr>
                                                <th>Staff Member</th>
                                                <th>Role</th>
                                                <th>Department</th>
                                                <th>Staff ID</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredStaff.length > 0 ? (
                                                filteredStaff.map(staff => (
                                                    <tr key={staff.id}>
                                                        <td>
                                                            <div className="staff-directory-person">
                                                                <span>{staff.initials}</span>
                                                                <strong>{staff.name}</strong>
                                                            </div>
                                                        </td>
                                                        <td>{staff.role}</td>
                                                        <td>{staff.department}</td>
                                                        <td>{staff.id.startsWith('DOC-')
                                                            ? `DOC-${staff.id.replace('DOC-', '').padStart(4, '0')}`
                                                            : `EMP-${staff.id.replace('EMP-', '').padStart(4, '0')}`}
                                                        </td>
                                                        <td>
                                                            <span className="staff-directory-status">
                                                                {staff.status || 'UNKNOWN'}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="5">
                                                        No staff members found.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {activeTab === 'attendance' && (
                            <div className="staff-attendance">
                                <div className="staff-section-heading">
                                    <div>
                                        <h3>Attendance & Timesheets</h3>
                                        <p>Monitor daily staff attendance and working hours.</p>
                                    </div>
                                    <span>{attendanceRecords.length} Records</span>
                                </div>

                                <div className="staff-attendance-summary">
                                    <div>
                                        <span>Present</span>
                                        <strong>{attendanceRecords.filter(r => r.status === 'Present').length}</strong>
                                    </div>
                                    <div>
                                        <span>Late</span>
                                        <strong>{attendanceRecords.filter(r => r.status === 'Late').length}</strong>
                                    </div>
                                    <div>
                                        <span>Absent</span>
                                        <strong>{attendanceRecords.filter(r => r.status === 'Absent').length}</strong>
                                    </div>
                                </div>

                                <div className="staff-attendance-table-wrapper">
                                    <table className="staff-attendance-table">
                                        <thead>
                                            <tr>
                                                <th>Staff Member</th>
                                                <th>Department</th>
                                                <th>Check In</th>
                                                <th>Check Out</th>
                                                <th>Working Hours</th>
                                                <th>Status</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>

                                        
                                        <tbody>
                                            {filteredStaff.length > 0 ? (
                                                filteredStaff.map(staff => {
                                                    const numericStaffId = Number(staff.id.split('-')[1])

                                                    const record = filteredAttendanceRecords.find(
                                                        item => Number(item.staffId) === numericStaffId
                                                    )

                                                    return (
                                                        <tr key={staff.id}>
                                                            <td>{staff.name}</td>
                                                            <td>{staff.department}</td>
                                                            <td>{record?.checkIn || '--'}</td>
                                                            <td>{record?.checkOut || '--'}</td>
                                                            <td>
                                                                {record?.checkIn && record?.checkOut
                                                                    ? (() => {
                                                                        const [ih, im] = record.checkIn.split(':').map(Number)
                                                                        const [oh, om] = record.checkOut.split(':').map(Number)

                                                                        let checkInMinutes = ih * 60 + im
                                                                        let checkOutMinutes = oh * 60 + om

                                                                        if (checkOutMinutes < checkInMinutes) {
                                                                            checkOutMinutes += 24 * 60
                                                                        }

                                                                        const totalMinutes = checkOutMinutes - checkInMinutes
                                                                        const hours = Math.floor(totalMinutes / 60)
                                                                        const minutes = totalMinutes % 60

                                                                        return `${hours}h ${minutes}m`
                                                                    })()
                                                                    : record?.checkIn
                                                                        ? 'In Progress'
                                                                        : '--'}
                                                            </td>
                                                            <td>
                                                                <span className={`staff-attendance-status ${(record?.status || 'Not Checked In').toLowerCase().replaceAll(' ', '-')}`}>
                                                                    {record?.status || 'Not Checked In'}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <button
                                                                    type="button"
                                                                    className="staff-attendance-action"
                                                                    onClick={() => handleAttendanceAction(staff)}
                                                                    disabled={!!record?.checkOut}
                                                                >
                                                                    {record?.checkOut
                                                                        ? 'Completed'
                                                                        : record?.checkIn
                                                                            ? 'Check Out'
                                                                            : 'Check In'}
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    )
                                                })
                                            ) : (
                                                <tr>
                                                    <td colSpan="7" className="staff-attendance-empty">
                                                        No staff members found.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>

                                    </table>
                                </div>
                            </div>
                        )}

                        {activeTab === 'leave' && (
                            <div className="staff-leave-section">
                                <div className="staff-leave-header">
                                    <div>
                                        <h3>Leave & Absence Management</h3>
                                        <p>Manage staff leave requests and approvals</p>
                                    </div>

                                    <button
                                        className="staff-primary-btn"
                                        onClick={() => setIsLeaveModalOpen(true)}
                                    >
                                        <span className="material-symbols-outlined">add</span>
                                        New Leave Request
                                    </button>
                                </div>

                                <div className="staff-leave-summary">
                                    <div className="staff-leave-card">
                                        <span>Pending Requests</span>
                                        <h2>{leaveRequests.filter(r => r.status === 'Pending').length}</h2>
                                    </div>
                                    <div className="staff-leave-card">
                                        <span>Approved Requests</span>
                                        <h2>{leaveRequests.filter(r => r.status === 'Approved').length}</h2>
                                    </div>
                                    <div className="staff-leave-card">
                                        <span>Rejected Requests</span>
                                        <h2>{leaveRequests.filter(r => r.status === 'Rejected').length}</h2>
                                    </div>
                                </div>

                                <div className="staff-leave-table-wrapper">
                                    <table className="staff-leave-table">
                                        <thead>
                                            <tr>
                                                <th>Staff Member</th>
                                                <th>Department</th>
                                                <th>Leave Type</th>
                                                <th>Start Date</th>
                                                <th>End Date</th>
                                                <th>Reason</th>
                                                <th>Status</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {leaveRequests.length > 0 ? (
                                                leaveRequests.map(request => (
                                                    <tr key={request.id}>
                                                        <td>{request.staffName}</td>
                                                        <td>{request.department}</td>
                                                        <td>{request.leaveType}</td>
                                                        <td>{request.startDate}</td>
                                                        <td>{request.endDate}</td>
                                                        <td>{request.reason}</td>
                                                        <td>
                                                            <span className={`staff-leave-status ${request.status.toLowerCase()}`}>
                                                                {request.status}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            {request.status === 'Pending' ? (
                                                                <div className="staff-leave-actions">
                                                                    <button
                                                                        className="staff-leave-approve"
                                                                        onClick={() => handleLeaveStatus(request.id, 'Approved')}
                                                                    >
                                                                        Approve
                                                                    </button>
                                                                    <button
                                                                        className="staff-leave-reject"
                                                                        onClick={() => handleLeaveStatus(request.id, 'Rejected')}
                                                                    >
                                                                        Reject
                                                                    </button>
                                                                </div>
                                                            ) : (
                                                                <span className="staff-leave-completed">Completed</span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="8">No leave requests found.</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}


                        {activeTab === 'reports' && (
                            <EnterpriseAnalytics />
                        )}


                        {isLeaveModalOpen && (
                            <div className="staff-modal-overlay">
                                <div className="staff-modal">
                                    <div className="staff-modal-header">
                                        <div>
                                            <h3>New Leave Request</h3>
                                            <p>Enter staff leave details</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setIsLeaveModalOpen(false)}
                                        >
                                            ×
                                        </button>
                                    </div>

                                    <form onSubmit={handleLeaveSubmit}>
                                        <label>Staff Member *</label>
                                        <select
                                            value={leaveForm.staffName}
                                            onChange={e => {
                                                const selected = registeredStaff
                                                    .find(s => s.name === e.target.value)

                                                setLeaveForm(prev => ({
                                                    ...prev,
                                                    staffName: e.target.value,
                                                    department: selected?.department || ''
                                                }))
                                            }}
                                            required
                                        >
                                            <option value="">Select Staff Member</option>
                                            {registeredStaff.map((staff, index) => (
                                                <option key={`${staff.id}-${index}`} value={staff.name}>
                                                    {staff.name}
                                                </option>
                                            ))}
                                        </select>

                                        <label>Department</label>
                                        <input value={leaveForm.department} readOnly />

                                        <label>Leave Type *</label>
                                        <select
                                            value={leaveForm.leaveType}
                                            onChange={e => setLeaveForm(prev => ({
                                                ...prev,
                                                leaveType: e.target.value
                                            }))}
                                        >
                                            <option>Annual Leave</option>
                                            <option>Casual Leave</option>
                                            <option>Medical Leave</option>
                                            <option>Unpaid Leave</option>
                                            <option>Maternity Leave</option>
                                        </select>

                                        <div className="staff-leave-date-fields">
                                            <div>
                                                <label>Start Date *</label>
                                                <input
                                                    type="date"
                                                    value={leaveForm.startDate}
                                                    onChange={e => setLeaveForm(prev => ({
                                                        ...prev,
                                                        startDate: e.target.value
                                                    }))}
                                                    required
                                                />
                                            </div>

                                            <div>
                                                <label>End Date *</label>
                                                <input
                                                    type="date"
                                                    value={leaveForm.endDate}
                                                    min={leaveForm.startDate || undefined}
                                                    onChange={e => setLeaveForm(prev => ({
                                                        ...prev,
                                                        endDate: e.target.value
                                                    }))}
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <label>Reason *</label>
                                        <textarea
                                            value={leaveForm.reason}
                                            onChange={e => setLeaveForm(prev => ({
                                                ...prev,
                                                reason: e.target.value
                                            }))}
                                            placeholder="Enter reason for leave"
                                            required
                                        />

                                        <div className="staff-modal-actions">
                                            <button
                                                type="button"
                                                onClick={() => setIsLeaveModalOpen(false)}
                                            >
                                                Cancel
                                            </button>
                                            <button type="submit" className="staff-primary-btn">
                                                Submit Request
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}

                    </div>

                </div>

                <div className="staff-sidebar-column">

                    {selectedStaff ? (
                        <div className="staff-profile-card">
                            <span className="staff-profile-avatar">
                                {selectedStaff.initials}
                            </span>

                            <h3>{selectedStaff.name}</h3>
                            <span className="staff-active-label">
                                {selectedStaff.status}
                            </span>

                            <p>{selectedStaff.role} • {selectedStaff.department}</p>

                            <div className="profile-details">
                                <div>
                                    <span>Staff ID</span>
                                    <b>{selectedStaff.id}</b>
                                </div>
                                <div>
                                    <span>Email</span>
                                    <b>{selectedStaff.email || 'Not Available'}</b>
                                </div>
                                <div>
                                    <span>Phone</span>
                                    <b>{selectedStaff.phone || 'Not Available'}</b>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="staff-profile-card">
                            <p>Select a staff member to view profile.</p>
                        </div>
                    )}

                    <div className="staff-requests-card">
                        <h3>Shift Swaps & Leaves</h3>

                        <div className="request-item">
                            <span className="request-status">PENDING</span>
                            <strong>Shift Exchange Request</strong>
                            <p>Elena Rostova ↔ Daniel Kim (ED)</p>
                            <small>Oct 25 Evening → Oct 27 Morning</small>

                            <div className="request-actions">
                                <button>Decline</button>
                                <button>Approve Swap</button>
                            </div>
                        </div>

                        <div className="request-item">
                            <span className="request-status">3 DAYS</span>
                            <strong>CME Conference Leave</strong>
                            <p>Dr. Mateo Ramos (Pediatrics)</p>
                            <small>Nov 02 – Nov 04, 2026</small>

                            <div className="request-actions">
                                <button>Decline</button>
                                <button>Approve Leave</button>
                            </div>
                        </div>
                    </div>

                    <div className="staff-credential-card">
                        <h3>Credential Verification</h3>
                        <p>✓ Medical License – Verified</p>
                        <p>✓ Pediatric PALS – Active</p>
                        <p>✓ TB Screening – Cleared</p>
                    </div>

                </div>

            </div>

        </div>
    )
}

export default StaffReports