
import React from 'react'
import './Billing.css'

function Billing() {
    const [activeView, setActiveView] = React.useState('matrix')
    const [selectedWard, setSelectedWard] = React.useState('All Wards')
    const [selectedBedStatus, setSelectedBedStatus] = React.useState('All Bed States')
    const [bedSearch, setBedSearch] = React.useState('')
    const [admissionError, setAdmissionError] = React.useState('')

    const [isAdmissionModalOpen, setIsAdmissionModalOpen] = React.useState(false)

    const [admissionForm, setAdmissionForm] = React.useState({
        patientName: '',
        patientMrn: '',
        patientId: '',
        ward: '',
        bed: '',
        doctor: '',
        admissionDate: '',
        insurance: '',
        insuranceCoverage: '',
        deposit: ''
    })

    const [isPaymentModalOpen, setIsPaymentModalOpen] = React.useState(false)

    const [paymentForm, setPaymentForm] = React.useState({
        amount: '',
        method: 'Cash',
        reference: '',
    })

    const [invoicePayment, setInvoicePayment] = React.useState({
        paidAmount: 0,
        balanceDue: 0,
    })

    const [paymentHistory, setPaymentHistory] = React.useState([])

    const [selectedInvoiceAdmissionId, setSelectedInvoiceAdmissionId] = React.useState('')

    const [invoicePatients, setInvoicePatients] = React.useState([])

    const [invoiceBreakdown, setInvoiceBreakdown] = React.useState(null)

    const [invoicePatientDetails, setInvoicePatientDetails] = React.useState(null)

    const [invoiceLoading, setInvoiceLoading] = React.useState(false)

    const [invoiceError, setInvoiceError] = React.useState('')

    const fetchInvoiceBreakdown = async (admissionId) => {
        try {
            setInvoiceLoading(true)
            setInvoiceError('')

            const response = await fetch(
                `http://localhost:8080/api/admissions/${admissionId}/billing/breakdown`
            )

            if (!response.ok) {
                throw new Error('Failed to fetch invoice breakdown')
            }

            const data = await response.json()
            setInvoiceBreakdown(data)

            const paymentsResponse = await fetch(
                `http://localhost:8080/api/admissions/${admissionId}/payments`
            )

            if (!paymentsResponse.ok) {
                throw new Error('Failed to fetch payment history')
            }

            const payments = await paymentsResponse.json()

            setPaymentHistory(
                payments.map(payment => ({
                    id: payment.id,
                    amount: Number(payment.amount),
                    method: payment.method,
                    reference: payment.reference || 'N/A',
                    date: new Date(payment.paymentDate).toLocaleDateString('en-GB'),
                }))
            )

            const totalPaid = payments.reduce(
                (total, payment) => total + Number(payment.amount),
                0
            )

            const netBalance =
                (
                    Number(data.totalAmount || 0) *
                    (1 - Number(
                        invoicePatients.find(
                            item => String(item.admissionId) === String(admissionId)
                        )?.insuranceCoverage || 0
                    ) / 100)
                ) -
                Number(
                    invoicePatients.find(
                        item => String(item.admissionId) === String(admissionId)
                    )?.deposit || 0
                )

            setInvoicePayment({
                paidAmount: totalPaid,
                balanceDue: Math.max(
                    0,
                    Math.round((netBalance - totalPaid) * 100) / 100
                ),
            })

        } catch (error) {
            console.error('Invoice breakdown error:', error)
            setInvoiceError(error.message)
            setInvoiceBreakdown(null)
        } finally {
            setInvoiceLoading(false)
        }
    }

    const [paymentSuccess, setPaymentSuccess] = React.useState(false)
    const [isPaymentSubmitting, setIsPaymentSubmitting] = React.useState(false)
    const [bedSuccess, setBedSuccess] = React.useState(false)
    const [bedSuccessMessage, setBedSuccessMessage] = React.useState('')
    const [paymentError, setPaymentError] = React.useState('')

    const [censusPatients, setCensusPatients] = React.useState([
        {
            bed: '302B',
            name: 'Eleanor Vance',
            mrn: 'PT-84201',
            admitted: 'Oct 20, 2026',
            doctor: 'Dr. S. Jenkins',
            insurance: 'BCBS PPO (90%)',
            charges: 'Rs. 13,820.00',
            status: 'Bill Final',
            statusType: 'warning',
        },
        {
            bed: 'ICU-301',
            name: 'Robert Langdon',
            mrn: 'MRN-6520',
            admitted: 'Oct 22, 2026',
            doctor: 'Dr. S. Jenkins',
            insurance: 'Medicare Part A',
            charges: 'Rs. 18,450.00',
            status: 'In Treatment',
            statusType: 'neutral',
        },
        {
            bed: 'ICU-304',
            name: 'Elena Rodriguez',
            mrn: 'MRN-8871',
            admitted: 'Oct 21, 2026',
            doctor: 'Dr. R. Chen',
            insurance: 'Aetna Premier',
            charges: 'Rs. 6,450.00',
            status: 'Auth Pass',
            statusType: 'success',
        },
        {
            bed: '302A',
            name: 'Chloe Bennett',
            mrn: 'MRN-8849',
            admitted: 'Oct 21, 2026',
            doctor: 'Dr. M. Patel',
            insurance: 'UnitedHealthcare',
            charges: 'Rs. 8,240.00',
            status: 'Lab Pending',
            statusType: 'danger',
        },
    ])

    const [admittedBeds, setAdmittedBeds] = React.useState([])

    const [wards, setWards] = React.useState([])
    const [beds, setBeds] = React.useState([])
    const [registeredPatients, setRegisteredPatients] = React.useState([])
    const [registeredDoctors, setRegisteredDoctors] = React.useState([])
    const [admissionSuccess, setAdmissionSuccess] = React.useState(false)
    const [admissionSuccessMessage, setAdmissionSuccessMessage] = React.useState('')

    
    
    const fetchAdmissions = async () => {
        try {
            const response = await fetch('http://localhost:8080/api/admissions')

            if (!response.ok) {
                throw new Error('Failed to fetch admissions')
            }

            const data = await response.json()

            const admittedList = data.filter(
                (admission) => admission.status === 'ADMITTED'
            )

            const admissionPatients = await Promise.all(
                admittedList.map(async (admission) => {
                    let totalCharges = 0
                    let totalPaid = 0

                    try {
                        const billingResponse = await fetch(
                            `http://localhost:8080/api/admissions/${admission.id}/billing/breakdown`
                        )

                        if (!billingResponse.ok) {
                            throw new Error('Failed to fetch billing breakdown')
                        }

                        const billingData = await billingResponse.json()
                        totalCharges = Number(billingData.totalAmount || 0)

                        const paymentsResponse = await fetch(
                            `http://localhost:8080/api/admissions/${admission.id}/payments`
                        )

                        if (!paymentsResponse.ok) {
                            throw new Error('Failed to fetch payments')
                        }

                        const payments = await paymentsResponse.json()

                        totalPaid = payments.reduce(
                            (total, payment) => total + Number(payment.amount || 0),
                            0
                        )

                    } catch (error) {
                        console.error(
                            `Billing error for admission ${admission.id}:`,
                            error
                        )
                    }

                    const insuranceCoverage = Number(
                        admission.insuranceCoverage || 0
                    )

                    const deposit = Number(admission.deposit || 0)

                    const netBalance = Math.max(
                        0,
                        Math.round(
                            (
                                totalCharges * (1 - insuranceCoverage / 100)
                                - deposit
                                - totalPaid
                            ) * 100
                        ) / 100
                    )

                    return {
                        admissionId: admission.id,
                        patientId: admission.patient.id,
                        bedId: admission.bed.id,
                        bed: `${admission.bed.ward.name} - ${admission.bed.bedNumber}`,
                        name: admission.patient.name,
                        mrn: admission.patient.medicalRecordNumber,
                        admitted: admission.admissionDate,
                        doctor: `${admission.doctor.firstName} ${admission.doctor.lastName}`,
                        insurance: admission.insurance || 'Not Provided',
                        insuranceCoverage,
                        deposit,
                        charges: `Rs. ${netBalance.toLocaleString('en-LK', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                        })}`,
                        status: 'In Treatment',
                        statusType: 'neutral'
                    }
                })
            )

            setCensusPatients(admissionPatients)
            setInvoicePatients(admissionPatients)

            setSelectedInvoiceAdmissionId((previous) =>
                admissionPatients.some(
                    (item) => String(item.admissionId) === String(previous)
                )
                    ? previous
                    : String(admissionPatients[0]?.admissionId || '')
            )

        } catch (error) {
            console.error('Error fetching admissions:', error)
        }
    }



    const fetchInvoicePatientDetails = async (patientId) => {
        try {
            const response = await fetch(
                `http://localhost:8080/api/patients/${patientId}`
            )

            if (!response.ok) {
                throw new Error('Failed to fetch patient details')
            }

            const data = await response.json()
            setInvoicePatientDetails(data)
            return data

        } catch (error) {
            console.error('Patient details error:', error)
            return null
        }
    }

    const fetchBeds = async () => {
            try {
                const response = await fetch('http://localhost:8080/api/beds')

                if (!response.ok) {
                    throw new Error('Failed to fetch beds')
                }

                const data = await response.json()
                setBeds(data)

            } catch (error) {
                console.error('Error fetching beds:', error)
            }
    }

    React.useEffect(() => {
        const fetchPatients = async () => {
            try {
                const response = await fetch('http://localhost:8080/api/patients')

                if (!response.ok) {
                    throw new Error('Failed to fetch patients')
                }

                const data = await response.json()
                setRegisteredPatients(data)

                

            } catch (error) {
                console.error('Error fetching patients:', error)
            }
        }

        const fetchDoctors = async () => {
            try {
                const response = await fetch('http://localhost:8080/api/doctors')

                if (!response.ok) {
                    throw new Error('Failed to fetch doctors')
                }

                const data = await response.json()

                setRegisteredDoctors(data)

            } catch (error) {
                console.error('Error fetching doctors:', error)
            }
        }
        const fetchWards = async () => {
            try {
                const response = await fetch('http://localhost:8080/api/wards')
                if (!response.ok) {
                    throw new Error('Failed to fetch wards')
                }
                const data = await response.json()
                setWards(data)
            } catch (error) {
                console.error('Error fetching wards:', error)
            }
        }

        

        fetchWards()
        fetchBeds()
        fetchPatients()
        fetchDoctors()
        fetchAdmissions()

    }, [])

    React.useEffect(() => {
        if (selectedInvoiceAdmissionId) {
            const selectedAdmission = invoicePatients.find(
                (admission) =>
                    String(admission.admissionId) ===
                    String(selectedInvoiceAdmissionId)
            )

            fetchInvoiceBreakdown(selectedInvoiceAdmissionId)

            if (selectedAdmission?.patientId) {
                fetchInvoicePatientDetails(selectedAdmission.patientId)
            }
        }
    }, [selectedInvoiceAdmissionId, invoicePatients])

        const filteredWards = wards
            .filter((ward) =>
                selectedWard === 'All Wards' || ward.name === selectedWard
            )
            .map((ward) => {
                const wardBeds = beds
                    .filter((bed) => bed.ward.id === ward.id)
                    .map((bed) => ({
                        number: bed.bedNumber,
                        status: bed.status.toLowerCase()
                    }))
                    .filter((bed) => {
                        const matchesStatus =
                            selectedBedStatus === 'All Bed States' ||
                            bed.status === selectedBedStatus.toLowerCase()

                        const matchesSearch =
                            `bed ${bed.number}`.includes(bedSearch.trim().toLowerCase()) ||
                            String(bed.number).includes(bedSearch.trim())

                        return matchesStatus && (!bedSearch.trim() || matchesSearch)
                    })

                return { ...ward, filteredBeds: wardBeds }
            })
            
        const [isAddBedModalOpen, setIsAddBedModalOpen] = React.useState(false)
        const [selectedBedWard, setSelectedBedWard] = React.useState(null)
        const [bedsToAdd, setBedsToAdd] = React.useState(1)

        const handleAddBeds = async () => {
            if (!selectedBedWard || bedsToAdd < 1) {
                alert('Please enter a valid number of beds.')
                return
            }

            const existingBeds = beds.filter(
                (bed) => bed.ward.id === selectedBedWard.id
            )

            const remainingBeds = selectedBedWard.totalBeds - existingBeds.length

            if (bedsToAdd > remainingBeds) {
                alert(`You can only add ${remainingBeds} more beds to this ward.`)
                return
            }

            const highestBedNumber = existingBeds.reduce(
                (max, bed) => Math.max(max, bed.bedNumber),
                0
            )

            try {
                for (let i = 1; i <= bedsToAdd; i++) {
                    const params = new URLSearchParams({
                        wardId: selectedBedWard.id,
                        bedNumber: highestBedNumber + i
                    })

                    const response = await fetch(
                        `http://localhost:8080/api/beds?${params}`,
                        { method: 'POST' }
                    )

                    if (!response.ok) {
                        throw new Error(`Failed to create bed ${highestBedNumber + i}`)
                    }
                }

                const response = await fetch('http://localhost:8080/api/beds')

                if (!response.ok) {
                    throw new Error('Failed to refresh beds')
                }

                const updatedBeds = await response.json()
                setBeds(updatedBeds)

                setIsAddBedModalOpen(false)
                setSelectedBedWard(null)

                setBedSuccessMessage(
                    `${bedsToAdd} new beds added successfully to ${selectedBedWard.name}.`
                )
                setBedSuccess(true)

                setTimeout(() => {
                    setBedSuccess(false)
                }, 3000)
            } catch (error) {
                console.error('Error adding beds:', error)
                alert(error.message)
            }
        }

        const handleAdmissionSubmit = async (e) => {
            e.preventDefault()
            setPaymentError('')

            const {
                patientName,
                patientMrn,
                patientId,
                ward,
                bed,
                doctor,
                doctorId,
                admissionDate,
                insurance
            } = admissionForm

            if (!patientName || !patientMrn || !ward || !bed || !doctor || !admissionDate) {
                alert('Please fill in all required fields.')
                return
            }

            const selectedPatient = registeredPatients.find(
                (patient) =>
                    patient.name.toLowerCase() === patientName.trim().toLowerCase() &&
                    patient.medicalRecordNumber === patientMrn
            )

            if (!selectedPatient) {
                setAdmissionError('Please select a registered patient from the suggestions.')
                return
            }

            setAdmissionError('')

            const selectedDoctor = registeredDoctors.find(
                (item) =>
                    `${item.firstName} ${item.lastName}`.toLowerCase() ===
                    doctor.trim().toLowerCase()
            )

            if (!selectedDoctor) {
                setAdmissionError('Please select a registered doctor from the suggestions.')
                return
            }

            setAdmissionError('')

            const selectedBed = beds.find(
                (item) =>
                    item.ward.name === ward &&
                    item.bedNumber === Number(bed)
            )

            if (!selectedBed || selectedBed.status !== 'AVAILABLE') {
                alert('This bed is not available. Please select another bed.')
                return
            }

            try {
                const response = await fetch('http://localhost:8080/api/admissions', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        patient: { id: patientId },
                        bed: { id: selectedBed.id },
                        doctor: { id: doctorId },
                        admissionDate,
                        insurance,
                        insuranceCoverage: Number(admissionForm.insuranceCoverage),
                        deposit: Number(admissionForm.deposit || 0),
                        status: 'ADMITTED'
                    })
                })

                if (!response.ok) {
                    const errorData = await response.json()
                    throw new Error(errorData.message || 'Failed to create admission.')
                }

                const savedAdmission = await response.json()

                const bedsResponse = await fetch('http://localhost:8080/api/beds')

                if (!bedsResponse.ok) {
                    throw new Error('Admission saved, but failed to refresh beds.')
                }

                const updatedBeds = await bedsResponse.json()
                setBeds(updatedBeds)

                const newPatient = {
                    admissionId: savedAdmission.id,
                    bedId: savedAdmission.bed.id,
                    bed: `${ward} - ${bed}`,
                    name: patientName,
                    mrn: patientMrn,
                    admitted: admissionDate,
                    doctor,
                    insurance: insurance || 'Not Provided',
                    insuranceCoverage: savedAdmission.insuranceCoverage ?? Number(admissionForm.insuranceCoverage || 0),
                    deposit: savedAdmission.deposit ?? Number(admissionForm.deposit || 0),
                    charges: 'Rs. 0.00',
                    status: 'In Treatment',
                    statusType: 'neutral',
                }

                setAdmittedBeds((previous) => [
                    ...previous,
                    `${ward} - ${bed}`
                ])

                setCensusPatients((previous) => [
                    newPatient,
                    ...previous
                ])

                setInvoicePatients((previous) => [
                    newPatient,
                    ...previous
                ])

                setSelectedInvoiceAdmissionId(
                    String(savedAdmission.id)
                )

                setIsAdmissionModalOpen(false)
                setActiveView('census')

                setAdmissionForm({
                    patientName: '',
                    patientMrn: '',
                    patientId: '',
                    ward: '',
                    bed: '',
                    doctor: '',
                    doctorId: '',
                    admissionDate: '',
                    insurance: '',
                    insuranceCoverage: '',
                    deposit: ''
                })

                setAdmissionSuccessMessage(
                    `${patientName} has been admitted to ${ward} - Bed ${bed}.`
                )

                setAdmissionSuccess(true)

                setTimeout(() => {
                    setAdmissionSuccess(false)
                }, 4000)

            } catch (error) {
                console.error('Admission error:', error)
                alert(error.message)
            }
        }

        const [isDischargeModalOpen, setIsDischargeModalOpen] = React.useState(false)
        const [selectedDischargePatient, setSelectedDischargePatient] = React.useState(null)
        const [dischargeSuccess, setDischargeSuccess] = React.useState(false)
        const [dischargeError, setDischargeError] = React.useState('')
        const handleDischarge = (patient) => {
            setSelectedDischargePatient(patient)
            setIsDischargeModalOpen(true)
        }

        
        const handlePaymentSubmit = async (e) => {
            e.preventDefault()

            const amount = Number(paymentForm.amount)
            const balanceDue = invoicePayment.balanceDue

            console.log('Payment Debug:', { amount, balanceDue })

            if (!selectedInvoiceAdmissionId) {
                setPaymentError('Please select an admission.')
                return
            }

            if (!amount || amount <= 0) {
                setPaymentError('Please enter a valid payment amount.')
                return
            }

            if (amount > balanceDue) {
                setPaymentError('Payment amount cannot exceed the balance due.')
                return
            }

            try {
                setIsPaymentSubmitting(true)

                const response = await fetch(
                    `http://localhost:8080/api/admissions/${selectedInvoiceAdmissionId}/payments`,
                    {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            amount: amount,
                            method: paymentForm.method,
                            reference: paymentForm.reference
                        })
                    }
                )

                if (!response.ok) {
                    throw new Error('Failed to save payment.')
                }

                const savedPayment = await response.json()

                setInvoicePayment(previous => ({
                    paidAmount: previous.paidAmount + amount,
                    balanceDue: previous.balanceDue - amount,
                }))

                const updatedBalance = Math.max(
                    0,
                    Math.round((balanceDue - amount) * 100) / 100
                )

                const formattedBalance = `Rs. ${updatedBalance.toLocaleString('en-LK', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                })}`

                setCensusPatients(previous =>
                    previous.map(patient =>
                        String(patient.admissionId) === String(selectedInvoiceAdmissionId)
                            ? { ...patient, charges: formattedBalance }
                            : patient
                    )
                )

                setInvoicePatients(previous =>
                    previous.map(patient =>
                        String(patient.admissionId) === String(selectedInvoiceAdmissionId)
                            ? { ...patient, charges: formattedBalance }
                            : patient
                    )
                )

                setPaymentHistory(previous => [
                    ...previous,
                    {
                        id: savedPayment.id,
                        amount: savedPayment.amount,
                        method: savedPayment.method,
                        reference: savedPayment.reference || 'N/A',
                        date: new Date(savedPayment.paymentDate).toLocaleDateString('en-GB'),
                    },
                ])

                setPaymentError('')
                setPaymentSuccess(true)

                setPaymentForm({
                    amount: '',
                    method: 'Cash',
                    reference: '',
                })

                setIsPaymentModalOpen(false)

                setTimeout(() => setPaymentSuccess(false), 3000)

            } catch (error) {
                console.error('Payment error:', error)
                setPaymentError(error.message || 'Something went wrong while saving payment.')
            } finally {
                setIsPaymentSubmitting(false)
            }
        }


        const confirmDischarge = async () => {
            if (!selectedDischargePatient) return

            const patient = selectedDischargePatient

            try {
                const response = await fetch(
                    `http://localhost:8080/api/admissions/${patient.admissionId}/discharge`,
                    {
                        method: 'PUT'
                    }
                )

                if (!response.ok) {
                    const errorData = await response.json()
                    throw new Error(
                        errorData.message || 'Failed to discharge patient'
                    )
                }

                await fetchAdmissions()
                await fetchBeds()

                setIsDischargeModalOpen(false)
                setSelectedDischargePatient(null)
                setDischargeSuccess(true)

                setTimeout(() => {
                    setDischargeSuccess(false)
                }, 3000)

            } catch (error) {
                console.error('Discharge error:', error)
                setDischargeError(error.message || 'Failed to discharge patient.')
            }
        }

    const selectedInvoiceAdmission = invoicePatients.find(
        (admission) =>
            String(admission.admissionId) === String(selectedInvoiceAdmissionId)
    )
  const summaryCards = [
    {
      title: 'TOTAL INPATIENT CENSUS',
      value: censusPatients.length.toString(),
      suffix: '/ 194 Beds',
      detail: `${((censusPatients.length / 194) * 100).toFixed(1)}% Capacity`,
      icon: 'bed',
      color: 'teal',
    },
    {
      title: 'ADMISSION & DISCHARGE VELOCITY',
      value: '18',
      suffix: 'Scheduled / 12 New Admits',
      detail: '6 Patients Cleared & Invoiced',
      icon: 'swap_horiz',
      color: 'blue',
    },
    {
      title: 'RECEIVABLES & IN-HOUSE ACCOUNTS',
      value: 'Rs. 248,650.00',
      suffix: '',
      detail: '+4.2% MoM Velocity',
      icon: 'account_balance_wallet',
      color: 'purple',
    },
    {
      title: 'TURNAROUND & SANITIZATION',
      value: '8',
      suffix: 'Active Turnovers',
      detail: 'Turnover TAT: 42 mins (Goal <45m)',
      icon: 'cleaning_services',
      color: 'orange',
    },
  ]

  return (
    <div className="billing-page">
        {isPaymentModalOpen && (
            <div className="billing-modal-overlay">
                <div className="billing-modal">
                    <div className="billing-modal-header">
                        <div>
                            <h2>Receive Patient Payment</h2>
                            <p>Record a payment against the outstanding invoice.</p>
                        </div>

                        <button
                            type="button"
                            className="billing-modal-close"
                            onClick={() => setIsPaymentModalOpen(false)}
                        >
                            ×
                        </button>
                    </div>

                    <strong>{selectedInvoiceAdmission?.name || 'N/A'}</strong>
                    <form
                        className="billing-admission-form"
                        onSubmit={handlePaymentSubmit}
                    >
                        <label>
                            Payment Amount (LKR)
                            <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                placeholder="Enter payment amount"
                                value={paymentForm.amount}
                                onChange={(e) => setPaymentForm({
                                    ...paymentForm,
                                    amount: e.target.value
                                })}
                                required
                            />
                        </label>

                        <label>
                            Payment Method
                            <select
                                value={paymentForm.method}
                                onChange={(e) => setPaymentForm({
                                    ...paymentForm,
                                    method: e.target.value
                                })}
                            >
                                <option>Cash</option>
                                <option>Card</option>
                                <option>Bank Transfer</option>
                                <option>Insurance</option>
                            </select>
                        </label>

                        <label>
                            Reference Number
                            <input
                                type="text"
                                placeholder="Enter reference number"
                                value={paymentForm.reference}
                                onChange={(e) => setPaymentForm({
                                    ...paymentForm,
                                    reference: e.target.value
                                })}
                            />
                        </label>

                        <div className="billing-modal-actions">
                            <button
                                type="button"
                                onClick={() => setIsPaymentModalOpen(false)}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="primary"
                                disabled={isPaymentSubmitting}
                            >
                                {isPaymentSubmitting ? 'Processing...' : 'Confirm Payment'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}

    {isDischargeModalOpen && selectedDischargePatient && (
        <div className="billing-modal-overlay">
            <div className="billing-modal">
                <div className="billing-modal-header">
                    <div>
                        <h2>Confirm Patient Discharge</h2>
                        <p>Are you sure you want to discharge this patient?</p>
                    </div>

                    <button
                        type="button"
                        className="billing-modal-close"
                        onClick={() => setIsDischargeModalOpen(false)}
                    >
                        ×
                    </button>
                </div>

                <div className="billing-discharge-details">
                    <strong>{selectedDischargePatient.name}</strong>
                    <p>MRN: {selectedDischargePatient.mrn}</p>
                    <p>Bed: {selectedDischargePatient.bed}</p>
                </div>

                <div className="billing-modal-actions">
                    <button
                        type="button"
                        onClick={() => setIsDischargeModalOpen(false)}
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        className="billing-confirm-discharge"
                        onClick={confirmDischarge}
                    >
                        Confirm Discharge
                    </button>
                </div>
            </div>
        </div>
    )}

    {dischargeSuccess && (
        <div className="billing-success-toast">
            <span className="material-symbols-outlined">
                check_circle
            </span>
            <div>
                <strong>Discharge Successful!</strong>
                <p>Patient has been discharged successfully.</p>
            </div>
            <button
                type="button"
                onClick={() => setDischargeSuccess(false)}
            >
                ×
            </button>
        </div>
    )}

    {dischargeError && (
        <div className="billing-error-toast">
            <span className="material-symbols-outlined">
                error
            </span>
            <div>
                <strong>Discharge Failed!</strong>
                <p>{dischargeError}</p>
            </div>
            <button
                type="button"
                onClick={() => setDischargeError('')}
            >
                ×
            </button>
        </div>
    )}


    {paymentSuccess && (
        <div className="billing-success-toast">
            <span className="material-symbols-outlined">
                check_circle
            </span>
            <div>
                <strong>Payment Successful!</strong>
                <p>Patient payment has been recorded successfully.</p>
            </div>
            <button
                type="button"
                onClick={() => setPaymentSuccess(false)}
            >
                ×
            </button>
        </div>
    )}

    {admissionError && (
        <div className="billing-error-toast">
            <span className="material-symbols-outlined">
                error
            </span>
            <div>
                <strong>
                    {admissionError.toLowerCase().includes('doctor')
                        ? 'Doctor Not Selected'
                        : 'Patient Not Selected'}
                </strong>
                <p>{admissionError}</p>
            </div>
            <button
                type="button"
                onClick={() => setAdmissionError('')}
            >
                ×
            </button>
        </div>
    )}

    {admissionSuccess && (
        <div className="billing-admission-success-toast">
            <span className="material-symbols-outlined">
                check_circle
            </span>
            <div>
                <strong>Patient Admitted Successfully!</strong>
                <p>{admissionSuccessMessage}</p>
            </div>
            <button
                type="button"
                onClick={() => setAdmissionSuccess(false)}
            >
                ×
            </button>
        </div>
    )}

    {bedSuccess && (
        <div className="billing-success-toast">
            <span className="material-symbols-outlined">
                check_circle
            </span>

            <div>
                <strong>Beds Added Successfully!</strong>
                <p>{bedSuccessMessage}</p>
            </div>

            <button
                type="button"
                onClick={() => setBedSuccess(false)}
            >
                ×
            </button>
        </div>
    )}

    {paymentError && (
        <div className="billing-error-toast">
            <span className="material-symbols-outlined">
                error
            </span>
            <div>
                <strong>Payment Failed!</strong>
                <p>{paymentError}</p>
            </div>
            <button
                type="button"
                onClick={() => setPaymentError('')}
            >
                ×
            </button>
        </div>
    )}

    {isAddBedModalOpen && selectedBedWard && (
        <div className="billing-modal-overlay">
            <div className="billing-modal">
                <div className="billing-modal-header">
                    <div>
                        <h2>Add Beds</h2>
                        <p>Add new beds to {selectedBedWard.name}</p>
                    </div>

                    <button
                        type="button"
                        className="billing-modal-close"
                        onClick={() => setIsAddBedModalOpen(false)}
                    >
                        ×
                    </button>
                </div>

                <form className="billing-admission-form">
                    <label>
                        Ward Name
                        <input
                            type="text"
                            value={selectedBedWard.name}
                            readOnly
                        />
                    </label>

                    <label>
                        Number of Beds to Add
                        <input
                            type="number"
                            min="1"
                            value={bedsToAdd}
                            onChange={(e) => setBedsToAdd(Number(e.target.value))}
                            required
                        />
                    </label>

                    <div className="billing-modal-actions">
                        <button
                            type="button"
                            onClick={() => setIsAddBedModalOpen(false)}
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            className="primary"
                            onClick={handleAddBeds}
                        >
                            Save Beds
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )}

    {isAdmissionModalOpen && (
        <div className="billing-modal-overlay">
            <div className="billing-modal">
            <div className="billing-modal-header">
                <div>
                <h2>Admit New Patient</h2>
                <p>Register an inpatient and allocate a hospital bed.</p>
                </div>
                <button
                type="button"
                onClick={() => setIsAdmissionModalOpen(false)}
                className="billing-modal-close"
                >
                ×
                </button>
            </div>

            <form
                className="billing-admission-form"
                onSubmit={handleAdmissionSubmit}
            >
                <div className="billing-patient-search">
                    <label>
                        Patient Name

                        <input
                            type="text"
                            placeholder="Enter patient name"
                            value={admissionForm.patientName}
                            onChange={(e) => {
                                setAdmissionForm({
                                    ...admissionForm,
                                    patientName: e.target.value,
                                    patientMrn: ''
                                })
                                setAdmissionError('')
                            }}
                            autoComplete="off"
                        />

                        {admissionError && admissionError.includes('patient') && (
                            <small className="billing-field-error">
                                Please select a registered patient.
                            </small>
                        )}
                    </label>

                    {admissionForm.patientName.trim() &&
                        !registeredPatients.some(
                            (patient) =>
                            patient.name.toLowerCase() ===
                            admissionForm.patientName.trim().toLowerCase()
                        ) && (
                            <div className="billing-patient-suggestions">
                            {registeredPatients
                                .filter((patient) =>
                                    patient.name.toLowerCase().startsWith(
                                        admissionForm.patientName.trim().toLowerCase()
                                    )
                                )
                                .map((patient) => (
                                    <button
                                        type="button"
                                        key={patient.id}
                                        onClick={() =>
                                            setAdmissionForm({
                                                ...admissionForm,
                                                patientName: patient.name,
                                                patientMrn: patient.medicalRecordNumber,
                                                patientId: patient.id
                                            })
                                        }
                                    >
                                        <strong>{patient.name}</strong>
                                        <small>{patient.medicalRecordNumber}</small>
                                    </button>
                                ))}
                        </div>
                    )}
                </div>

                <label>
                Patient MRN
                <input
                    type="text"
                    placeholder="Enter MRN"
                    value={admissionForm.patientMrn}
                    onChange={(e) => setAdmissionForm({...admissionForm, patientMrn: e.target.value})}
                />
                </label>

                <label>
                Ward
                <select
                    value={admissionForm.ward}
                    onChange={(e) => setAdmissionForm({...admissionForm, ward: e.target.value, bed: ''})}
                >
                    <option value="">Select Ward</option>
                    {wards.map((ward) => (
                    <option key={ward.name} value={ward.name}>{ward.name}</option>
                    ))}
                </select>
                </label>

                <label>
                Bed Number
                <select
                    value={admissionForm.bed}
                    onChange={(e) => setAdmissionForm({...admissionForm, bed: e.target.value})}
                >
                    <option value="">Select Bed</option>
                    {beds
                        .filter((bed) =>
                            bed.ward.name === admissionForm.ward &&
                            bed.status === 'AVAILABLE'
                        )
                        .map((bed) => (
                            <option key={bed.id} value={bed.bedNumber}>
                                Bed {bed.bedNumber}
                            </option>
                        ))}
                </select>
                </label>

                <div className="billing-patient-search">
                    <label>
                        Attending Doctor

                        <input
                            type="text"
                            placeholder="Enter doctor name"
                            value={admissionForm.doctor}
                            onChange={(e) => {
                                setAdmissionForm({
                                    ...admissionForm,
                                    doctor: e.target.value
                                })
                                setAdmissionError('')
                            }}
                            autoComplete="off"
                        />
                    </label>

                    {admissionForm.doctor.trim() &&
                        !registeredDoctors.some(
                            (doctor) =>
                            `${doctor.firstName} ${doctor.lastName}`.toLowerCase() ===
                            admissionForm.doctor.trim().toLowerCase()
                        ) && (
                            <div className="billing-patient-suggestions">
                            {registeredDoctors
                                .filter((doctor) =>
                                    `${doctor.firstName} ${doctor.lastName}`
                                        .toLowerCase()
                                        .startsWith(admissionForm.doctor.trim().toLowerCase())
                                )
                                .map((doctor) => (
                                    <button
                                        type="button"
                                        key={doctor.id}
                                        onClick={() =>
                                            setAdmissionForm({
                                                ...admissionForm,
                                                doctor: `${doctor.firstName} ${doctor.lastName}`,
                                                doctorId: doctor.id
                                            })
                                        }
                                    >
                                        <strong>
                                            {doctor.firstName} {doctor.lastName}
                                        </strong>

                                        <small>{doctor.specialization}</small>
                                    </button>
                                ))}
                        </div>
                    )}
                </div>

                <label>
                Admission Date
                <input
                    type="date"
                    value={admissionForm.admissionDate}
                    onChange={(e) => setAdmissionForm({...admissionForm, admissionDate: e.target.value})}
                />
                </label>

                <label>
                Insurance / TPA
                <input
                    type="text"
                    placeholder="Enter insurance provider"
                    value={admissionForm.insurance}
                    onChange={(e) => setAdmissionForm({...admissionForm, insurance: e.target.value})}
                />
                </label>

                <label>
                    Insurance Coverage (%)
                    <input
                        type="number"
                        min="0"
                        max="100"
                        step="1"
                        placeholder="Enter coverage percentage"
                        value={admissionForm.insuranceCoverage}
                        onChange={(e) => setAdmissionForm({
                            ...admissionForm,
                            insuranceCoverage: e.target.value
                        })}
                    />
                </label>

                <label>
                    Pre-Admission Deposit (Rs.)
                    <input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="Enter deposit amount"
                        value={admissionForm.deposit}
                        onChange={(e) => setAdmissionForm({
                            ...admissionForm,
                            deposit: e.target.value
                        })}
                    />
                </label>

                <div className="billing-modal-actions">
                <button type="button" onClick={() => setIsAdmissionModalOpen(false)}>
                    Cancel
                </button>
                <button type="submit" className="primary">
                    Admit Patient
                </button>
                </div>
            </form>
            </div>
        </div>
    )}

      <div className="billing-header">
        <div>
          <p className="billing-breadcrumb">
            Hospital Operations / Billing & Inpatient
          </p>

          <h1>Inpatient Bed Registry & Revenue Management</h1>

          <p className="billing-subtitle">
            Manage patient admissions, ward allocation, billing and payments.
          </p>

          <div className="billing-header-actions">
                <button
                    type="button"
                    className="billing-action-btn"
                    onClick={() => setIsAdmissionModalOpen(true)}
                >
                    <span className="material-symbols-outlined">person_add</span>
                    Admit New Patient
                </button>

                <button type="button" className="billing-action-btn">
                    <span className="material-symbols-outlined">receipt_long</span>
                    Insurance Claim Batch
                    <span className="billing-ready-badge">8 Ready</span>
                </button>

                <button type="button" className="billing-action-btn primary">
                    <span className="material-symbols-outlined">receipt</span>
                    Generate Patient Invoice
                </button>
            </div>
        </div>
      </div>

      <div className="billing-summary-grid">
        {summaryCards.map((card, index) => (
          <div
            className={`billing-summary-card ${card.color}`}
            key={index}
          >
            <div className="billing-card-top">
              <span>{card.title}</span>
              <span className="material-symbols-outlined">
                {card.icon}
              </span>
            </div>

            <div className="billing-card-value">
              <strong>{card.value}</strong>
              {card.suffix && <span>{card.suffix}</span>}
            </div>

            <div className="billing-card-detail">
              {card.detail}
            </div>
          </div>
        ))}
      </div>


        <div className="billing-navigation">
            <button
                type="button"
                className={`billing-tab ${activeView === 'matrix' ? 'active' : ''}`}
                onClick={() => setActiveView('matrix')}
            >
                <span className="material-symbols-outlined">grid_view</span>
                Ward & Bed Visual Matrix
            </button>

            <button
                type="button"
                className={`billing-tab ${activeView === 'census' ? 'active' : ''}`}
                onClick={() => setActiveView('census')}
            >
                <span className="material-symbols-outlined">groups</span>
                Census List
                <span className="billing-tab-count">{censusPatients.length}</span>
            </button>

            <button
                type="button"
                className={`billing-tab ${activeView === 'invoice' ? 'active' : ''}`}
                onClick={() => setActiveView('invoice')}
            >
                <span className="material-symbols-outlined">receipt_long</span>
                Itemized Invoice
            </button>
        </div>


      
        <div className="billing-content">
            {activeView === 'matrix' && (
                <>
                <div className="billing-section-header">
                    <div>
                    <h2>Ward & Bed Visual Matrix</h2>
                    <p>Real-time overview of hospital ward occupancy and bed availability.</p>
                    </div>
                    <span className="billing-live-status">
                    <span className="billing-live-dot"></span>
                    Live Census
                    </span>
                </div>

                <div className="billing-filters">
                    <select
                        value={selectedWard}
                        onChange={(e) => setSelectedWard(e.target.value)}
                    >
                        <option>All Wards</option>
                        <option>General Ward A</option>
                        <option>General Ward B</option>
                        <option>Surgical Ward</option>
                        <option>Medical Ward</option>
                        <option>ICU</option>
                        <option>Pediatric Ward</option>
                    </select>

                    <select
                        value={selectedBedStatus}
                        onChange={(e) => setSelectedBedStatus(e.target.value)}
                    >
                        <option>All Bed States</option>
                        <option>Occupied</option>
                        <option>Available</option>
                        <option>Cleaning</option>
                    </select>

                    <input
                        type="text"
                        placeholder="Search bed or patient..."
                        value={bedSearch}
                        onChange={(e) => setBedSearch(e.target.value)}
                    />
                </div>

                <div className="billing-legend">
                    <span><i className="bed-dot available"></i> Available</span>
                    <span><i className="bed-dot occupied"></i> Occupied</span>
                    <span><i className="bed-dot cleaning"></i> Cleaning</span>
                    <span><i className="bed-dot reserved"></i> Reserved</span>
                </div>

                
                <div className="billing-ward-grid">
                    {filteredWards.map((ward) => (
                        <div className="billing-ward-card" key={ward.name}>
                        <div className="billing-ward-heading">
                            <div>
                            <h3>{ward.name}</h3>
                            <p>
                                {beds.filter((bed) => bed.ward.id === ward.id).length} Total Beds
                            </p>
                            </div>
                            <button
                                type="button"
                                className="billing-add-bed-btn"
                                onClick={() => {
                                    setSelectedBedWard(ward)
                                    setBedsToAdd(1)
                                    setIsAddBedModalOpen(true)
                                }}
                            >
                                <span className="material-symbols-outlined">add_box</span>
                            </button>
                        </div>

                        <div className="billing-bed-grid">
                            {ward.filteredBeds.map((bed) => (
                            <div
                                key={bed.number}
                                className={`billing-bed ${bed.status}`}
                                title={`Bed ${bed.number} - ${bed.status}`}
                            >
                                {bed.number}
                            </div>
                            ))}
                        </div>

                        <div className="billing-ward-footer">
                            <span>
                            {ward.filteredBeds.filter((bed) => bed.status === 'occupied').length} Occupied
                            </span>
                            <span>
                            {ward.filteredBeds.filter((bed) => bed.status === 'available').length} Available
                            </span>
                        </div>
                        </div>
                    ))}

                    {filteredWards.length === 0 && (
                        <p className="billing-empty-state">
                        No beds found matching your filters.
                        </p>
                    )}
                </div>

                </>
            )}

            
            {activeView === 'census' && (
                <>
                    <div className="billing-section-header">
                    <div>
                        <h2>Active Ward Admissions & Financial Status</h2>
                        <p>Currently admitted patients and their billing information.</p>
                    </div>
                    <span className="billing-live-status">
                        {censusPatients.length} Patients
                    </span>
                    </div>

                    <div className="billing-table-wrapper">
                    <table className="billing-table">
                        <thead>
                        <tr>
                            <th>BED #</th>
                            <th>PATIENT & MRN</th>
                            <th>ADMITTED</th>
                            <th>ATTENDING</th>
                            <th>INSURANCE / TPA</th>
                            <th>CHARGES</th>
                            <th>CLEARANCE</th>
                        </tr>
                        </thead>

                        <tbody>
                        {censusPatients.map((patient) => (
                            <tr key={patient.bed}>
                            <td><strong>{patient.bed}</strong></td>
                            <td>
                                <strong>{patient.name}</strong>
                                <small>{patient.mrn}</small>
                            </td>
                            <td>{patient.admitted}</td>
                            <td>{patient.doctor}</td>
                            <td>{patient.insurance}</td>
                            <td><strong>{patient.charges}</strong></td>
                            <td>
                                <span className={`billing-status ${patient.statusType}`}>
                                {patient.status}
                                </span>

                                <button
                                    type="button"
                                    className="billing-discharge-btn"
                                    onClick={() => handleDischarge(patient)}
                                >
                                    Discharge
                                </button>
                            </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                    </div>
                </>
            )}

            
            {activeView === 'invoice' && (
                <>
                    <div className="billing-section-header">
                    <div>
                        <h2>Itemized Patient Invoice</h2>
                        <p>Detailed breakdown of inpatient treatment charges and payments.</p>
                    </div>
                    <div>
                        <span className="billing-live-status">Invoice Preview</span>

                        <select
                            value={selectedInvoiceAdmissionId}
                            onChange={(e) => setSelectedInvoiceAdmissionId(e.target.value)}
                        >
                            {invoicePatients.map((patient) => (
                                <option key={patient.admissionId} value={String(patient.admissionId)}>
                                    {patient.name} - {patient.mrn} (Admission #{patient.admissionId})
                                </option>
                            ))}
                        </select>
                    </div>
                    </div>

                    <div className="billing-invoice">
                    <div className="billing-invoice-patient">
                        <div>
                        <span className="billing-invoice-label">PATIENT NAME</span>
                        <h3>{invoicePatientDetails?.name || 'Loading...'}</h3>
                        <p>
                            MRN: {invoicePatientDetails?.medicalRecordNumber || 'N/A'}
                        </p>
                        </div>
                        <div>
                            <span className="billing-invoice-label">ATTENDING DOCTOR</span>
                            <h3>{selectedInvoiceAdmission?.doctor || 'Not Available'}</h3>
                            <p>
                                Admission: {selectedInvoiceAdmission?.admitted || 'N/A'}
                            </p>
                        </div>
                    </div>

                    <div className="billing-invoice-items">
                        {invoiceLoading ? (
                            <p>Loading invoice breakdown...</p>
                        ) : invoiceError ? (
                            <p className="billing-error-text">{invoiceError}</p>
                        ) : invoiceBreakdown ? (
                            [
                                {
                                    name: 'Room Charges',
                                    amount: invoiceBreakdown.roomCharges
                                },
                                {
                                    name: 'Nursing Charges',
                                    amount: invoiceBreakdown.nursingCharges
                                },
                                {
                                    name: 'Pharmacy & Infusions',
                                    amount: invoiceBreakdown.pharmacyCharges
                                }
                            ].map((item) => (
                                <div className="billing-invoice-item" key={item.name}>
                                    <div>
                                        <h4>{item.name}</h4>
                                    </div>
                                    <strong>
                                        Rs. {Number(item.amount).toLocaleString('en-LK', {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2
                                        })}
                                    </strong>
                                </div>
                            ))
                        ) : (
                            <p>No invoice breakdown available.</p>
                        )}
                    </div>

                    <div className="billing-invoice-summary">
                        <div>
                        <span>Gross Claim Total</span>
                        <strong>
                            Rs. {Number(invoiceBreakdown?.totalAmount || 0).toLocaleString('en-LK', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2
                            })}
                        </strong>
                        </div>
                        <div className="insurance-deduction">
                        <span>
                            Insurance Coverage ({selectedInvoiceAdmission?.insuranceCoverage ?? 0}%)
                        </span>
                        <strong>
                            - Rs. {(
                                Number(invoiceBreakdown?.totalAmount || 0) *
                                Number(selectedInvoiceAdmission?.insuranceCoverage || 0) / 100
                            ).toLocaleString('en-LK', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2
                            })}
                        </strong>
                        </div>
                        <div>
                        <span>Deductible & Co-Pay Share</span>
                        <strong>
                            Rs. {(
                                Number(invoiceBreakdown?.totalAmount || 0) *
                                (100 - Number(selectedInvoiceAdmission?.insuranceCoverage || 0)) / 100
                            ).toLocaleString('en-LK', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2
                            })}
                        </strong>
                        </div>
                        <div>
                        <span>Patient Pre-Admission Deposit</span>
                        <strong>
                            - Rs. {Number(selectedInvoiceAdmission?.deposit || 0).toLocaleString('en-LK', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2
                            })}
                        </strong>
                        </div>
                        <div className="billing-invoice-balance">
                        <div>
                            <span>NET BALANCE DUE</span>
                            <small>
                                {invoicePayment.balanceDue <= 0
                                    ? 'Fully Paid'
                                    : 'Payable at Discharge Desk'}
                            </small>
                        </div>
                        <strong>
                            Rs. {Math.max(
                                0,
                                (
                                    Number(invoiceBreakdown?.totalAmount || 0) *
                                    (1 - Number(selectedInvoiceAdmission?.insuranceCoverage || 0) / 100)
                                ) -
                                Number(selectedInvoiceAdmission?.deposit || 0) -
                                invoicePayment.paidAmount
                            ).toLocaleString('en-LK', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2
                            })}
                        </strong>
                        </div>

                        <button
                            type="button"
                            className="billing-action-btn primary"
                            disabled={invoicePayment.balanceDue <= 0}
                            onClick={() => setIsPaymentModalOpen(true)}
                        >
                            <span className="material-symbols-outlined">payments</span>
                            Receive Payment
                        </button>
                    </div> 
                    </div>

                    <div className="billing-payment-history">
                        <h3>Payment History</h3>

                        {paymentHistory.length === 0 ? (
                            <p className="billing-empty-history">
                                No payments recorded yet.
                            </p>
                        ) : (
                            <div className="billing-history-table-wrapper">
                                <table className="billing-history-table">
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th>Reference Number</th>
                                            <th>Payment Method</th>
                                            <th>Amount (LKR)</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {paymentHistory.map((payment) => (
                                            <tr key={payment.id}>
                                                <td>{payment.date}</td>
                                                <td>{payment.reference}</td>
                                                <td>{payment.method}</td>
                                                <td>
                                                    Rs. {payment.amount.toLocaleString('en-US', {
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2,
                                                    })}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </>
            )}

        </div>

    </div>
  )
}

export default Billing
