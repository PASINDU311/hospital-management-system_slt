import { useState, useEffect } from 'react'
import './Laboratory.css'
import { api } from '../../services/api'



function Laboratory() {
        const [searchTerm, setSearchTerm] = useState('')
        const [selectedDivision, setSelectedDivision] = useState('All Divisions')
        const [selectedPriority, setSelectedPriority] = useState('All Tiers')
        const [activeTab, setActiveTab] = useState('All Lab Orders')
        const [currentPage, setCurrentPage] = useState(1)
        const handleSearchChange = (value) => {
            setSearchTerm(value)
            setCurrentPage(1)
        }

        const handleDivisionChange = (value) => {
            setSelectedDivision(value)
            setCurrentPage(1)
        }

        const handlePriorityChange = (value) => {
            setSelectedPriority(value)
            setCurrentPage(1)
        }

        const handleTabChange = (tab) => {
            setActiveTab(tab)
            setCurrentPage(1)
        }
        const ordersPerPage = 5
        const [isOrderModalOpen, setIsOrderModalOpen] = useState(false)
        const [patients, setPatients] = useState([])
        const [patientSuggestions, setPatientSuggestions] = useState([])
        const [showPatientSuggestions, setShowPatientSuggestions] = useState(false)
        const [doctors, setDoctors] = useState([])
        const [doctorSuggestions, setDoctorSuggestions] = useState([])
        const [showDoctorSuggestions, setShowDoctorSuggestions] = useState(false)
        const [newOrder, setNewOrder] = useState({
            patient: '',
            mrn: '',
            specimen: '',
            test: '',
            division: '',
            priority: 'Routine',
            doctor: ''
        })

        const [labOrders, setLabOrders] = useState([])
        const [qcLogs, setQcLogs] = useState([])

        const [isQCModalOpen, setIsQCModalOpen] = useState(false)

        const [newQCLog, setNewQCLog] = useState({
            analyzerName: '',
            testName: '',
            controlLevel: '',
            expectedValue: '',
            observedValue: '',
            unit: '',
            qcStatus: 'Unclassified',
            performedBy: ''
        })

        const [isLoading, setIsLoading] = useState(true)
        const [error, setError] = useState('')
        const [isResultModalOpen, setIsResultModalOpen] = useState(false)
        const [isSignOffModalOpen, setIsSignOffModalOpen] = useState(false)
        const [isCriticalAckModalOpen, setIsCriticalAckModalOpen] = useState(false)
        const [isViewResultModalOpen, setIsViewResultModalOpen] = useState(false)
        const [pathologistName, setPathologistName] = useState('')
        const [selectedLabOrder, setSelectedLabOrder] = useState(null)
        const [labResult, setLabResult] = useState({
            result: '',
            resultUnit: '',
            referenceRange: '',
            resultRemarks: '',
            resultFlag: 'Unclassified'
        })

        
        
        useEffect(() => {
            const loadLabOrders = async () => {
                try {
                    const data = await api.get('/lab-orders')
                    setLabOrders(data)
                    setError('')
                } catch (err) {
                    setError(err.message || 'Failed to load laboratory orders')
                } finally {
                    setIsLoading(false)
                }
            }

            const loadPatients = async () => {
                try {
                    const data = await api.get('/patients')
                    setPatients(data)
                } catch (err) {
                    console.error('Failed to load patients:', err)
                }
            }

            const loadDoctors = async () => {
                try {
                    const data = await api.get('/doctors')
                    setDoctors(data)
                } catch (err) {
                    console.error('Failed to load doctors:', err)
                }
            }

            loadLabOrders()
            loadPatients()
            loadDoctors()

            api.get('/lab-qc-logs')
                .then(data => setQcLogs(data))
                .catch(error => console.error('Failed to load QC logs:', error))
        }, [])



        
        const handleCreateLabOrder = async (event) => {
            event.preventDefault()

            const newLabOrder = {
                patient: newOrder.patient,
                mrn: newOrder.mrn,
                specimen: newOrder.specimen,
                test: newOrder.test,
                division: newOrder.division,
                priority: newOrder.priority,
                doctor: newOrder.doctor
            }

            try {
                const savedOrder = await api.post('/lab-orders', newLabOrder)

                setLabOrders((previousOrders) => [
                    savedOrder,
                    ...previousOrders
                ])

                setNewOrder({
                    patient: '',
                    mrn: '',
                    specimen: '',
                    test: '',
                    division: '',
                    priority: 'Routine',
                    doctor: ''
                })

                setIsOrderModalOpen(false)
                setError('')

            } catch (err) {
                const message = err.message || ''

                if (
                    message.includes('Specimen ID already exists') ||
                    message.includes('409')
                ) {
                    setError(
                        'Specimen ID already exists. Please enter a different Specimen ID.'
                    )
                } else {
                    setError('Failed to create laboratory order. Please try again.')
                }
            }
        }

        const handleCreateQCLog = async (event) => {
            event.preventDefault()

            try {
                const savedQCLog = await api.post('/lab-qc-logs', newQCLog)

                setQcLogs((previousLogs) => [
                    savedQCLog,
                    ...previousLogs
                ])

                setNewQCLog({
                    analyzerName: '',
                    testName: '',
                    controlLevel: '',
                    expectedValue: '',
                    observedValue: '',
                    unit: '',
                    qcStatus: 'Unclassified',
                    performedBy: ''
                })

                setIsQCModalOpen(false)
            } catch (err) {
                console.error('Failed to create QC log:', err)
                alert('Failed to save QC record. Please try again.')
            }
        }

        const handleCollectLabOrder = async (orderId) => {
            try {
                const updatedOrder = await api.put(
                    `/lab-orders/${orderId}/collect`
                )

                setLabOrders((previousOrders) =>
                    previousOrders.map((order) =>
                        order.id === orderId ? updatedOrder : order
                    )
                )

                setError('')
            } catch (err) {
                setError(err.message || 'Failed to collect specimen')
            }
        }

        const handleProcessLabOrder = async (orderId) => {
            try {
                const updatedOrder = await api.put(
                    `/lab-orders/${orderId}/process`
                )

                setLabOrders((previousOrders) =>
                    previousOrders.map((order) =>
                        order.id === orderId ? updatedOrder : order
                    )
                )

                setError('')
            } catch (err) {
                setError(err.message || 'Failed to process specimen')
            }
        }

        const handleSaveLabResult = async (event) => {
            event.preventDefault()

            if (!selectedLabOrder) return

            try {
                const updatedOrder = await api.put(
                    `/lab-orders/${selectedLabOrder.id}/result`,
                    labResult
                )

                setLabOrders((previousOrders) =>
                    previousOrders.map((order) =>
                        order.id === updatedOrder.id ? updatedOrder : order
                    )
                )

                setIsResultModalOpen(false)
                setSelectedLabOrder(null)
                setError('')
            } catch (err) {
                setError(err.message || 'Failed to save laboratory result')
            }
        }

        const handleSignOffLabResult = async (orderId, reviewedBy) => {
            try {
                const updatedOrder = await api.put(
                    `/lab-orders/${orderId}/sign-off`,
                    { reviewedBy }
                )

                setLabOrders((previousOrders) =>
                    previousOrders.map((order) =>
                        order.id === updatedOrder.id ? updatedOrder : order
                    )
                )

                setError('')
                setIsSignOffModalOpen(false)
                setSelectedLabOrder(null)
            } catch (err) {
                setError(err.message || 'Failed to sign off laboratory result')
            }
        }

        const handleAcknowledgeCritical = (orderId) => {
            const order = labOrders.find(
                (item) => item.id === orderId
            )

            setSelectedLabOrder(order)
            setPathologistName('')
            setIsCriticalAckModalOpen(true)
        }

        const handleSubmitCriticalAcknowledgement = async (event) => {
            event.preventDefault()

            if (!selectedLabOrder || !pathologistName.trim()) return

            try {
                const updatedOrder = await api.put(
                    `/lab-orders/${selectedLabOrder.id}/acknowledge-critical`,
                    { acknowledgedBy: pathologistName.trim() }
                )

                setLabOrders((previousOrders) =>
                    previousOrders.map((order) =>
                        order.id === updatedOrder.id ? updatedOrder : order
                    )
                )

                setIsCriticalAckModalOpen(false)
                setSelectedLabOrder(null)
                setPathologistName('')
                setError('')
            } catch (err) {
                setError(err.message || 'Failed to acknowledge critical alert')
            }
        }

        const handleExportQCLog = () => {
            if (qcLogs.length === 0) {
                alert('No QC records available to export.')
                return
            }

            const headers = [
                'ID',
                'Analyzer',
                'Test',
                'Control Level',
                'Expected Value',
                'Observed Value',
                'Unit',
                'QC Status',
                'Performed By',
                'Performed At'
            ]

            const rows = qcLogs.map(log => [
                log.id,
                log.analyzerName,
                log.testName,
                log.controlLevel,
                log.expectedValue,
                log.observedValue,
                log.unit,
                log.qcStatus,
                log.performedBy,
                log.performedAt
            ])

            const csvContent = [headers, ...rows]
                .map(row =>
                    row.map(value =>
                        `"${String(value ?? '').replace(/"/g, '""')}"`
                    ).join(',')
                )
                .join('\n')

            const blob = new Blob([csvContent], {
                type: 'text/csv;charset=utf-8;'
            })

            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')

            link.href = url
            link.download = 'laboratory-qc-log.csv'
            link.click()

            URL.revokeObjectURL(url)
        }

        const handlePrintLabResult = () => {
            if (!selectedLabOrder) return

            const escapeHtml = (value) =>
                String(value ?? 'N/A').replace(/[&<>"']/g, (char) => ({
                    '&': '&amp;',
                    '<': '&lt;',
                    '>': '&gt;',
                    '"': '&quot;',
                    "'": '&#39;'
                })[char])

            const order = selectedLabOrder

            const printWindow = window.open('', '_blank', 'width=900,height=700')

            if (!printWindow) {
                alert('Please allow pop-ups to print the report.')
                return
            }

            const details = [
                ['Patient', order.patient],
                ['MRN', order.mrn],
                ['Specimen', order.specimen],
                ['Test', order.test],
                ['Result', `${order.result || 'N/A'} ${order.resultUnit || ''}`],
                ['Reference Range', order.referenceRange],
                ['Remarks', order.resultRemarks || 'No remarks'],
                ['Reviewed By', order.reviewedBy],
                ['Result Entered', order.resultEnteredAt],
                ['Signed Off', order.signedOffAt]
            ]

            printWindow.document.write(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Laboratory Result Report</title>
                    <style>
                        @page {
                            size: A4 portrait;
                            margin: 15mm;
                        }

                        body {
                            font-family: Arial, sans-serif;
                            color: #263b3b;
                            font-size: 12px;
                        }

                        h2 {
                            font-size: 20px;
                            margin-bottom: 24px;
                        }

                        .details {
                            border: 1px solid #ddd;
                            border-radius: 8px;
                            padding: 12px;
                        }

                        .row {
                            display: flex;
                            justify-content: space-between;
                            gap: 20px;
                            padding: 10px 0;
                            border-bottom: 1px solid #ddd;
                        }

                        .row:last-child {
                            border-bottom: none;
                        }

                        .label {
                            font-weight: bold;
                        }

                        .value {
                            text-align: right;
                        }
                    </style>
                </head>
                <body>
                    <h2>Laboratory Result Details</h2>
                    <div class="details">
                        ${details.map(([label, value]) => `
                            <div class="row">
                                <span class="label">${escapeHtml(label)}</span>
                                <span class="value">${escapeHtml(value)}</span>
                            </div>
                        `).join('')}
                    </div>
                    <script>
                        window.onafterprint = () => {
                            window.close()
                        }

                        window.onload = () => {
                            window.print()
                        }
                    <\/script>
                </body>
                </html>
            `)

            printWindow.document.close()
        }


        const filteredLabOrders = labOrders.filter((order) => {
            const searchValue = searchTerm.toLowerCase().trim()

            const matchesSearch =
                order.patient.toLowerCase().includes(searchValue) ||
                order.mrn.toLowerCase().includes(searchValue) ||
                order.specimen.toLowerCase().includes(searchValue) ||
                order.test.toLowerCase().includes(searchValue)

            const matchesDivision =
                selectedDivision === 'All Divisions' ||
                order.division === selectedDivision

            const matchesPriority =
                selectedPriority === 'All Tiers' ||
                (selectedPriority === 'Critical'
                    ? order.priority === 'STAT / Critical'
                    : order.priority === selectedPriority)

            const matchesTab =
                activeTab === 'All Lab Orders' ||
                (activeTab === 'STAT / Critical Queue' &&
                    (order.priority === 'STAT' || order.priority === 'STAT / Critical')) ||
                (activeTab === 'Sample Collection' &&
                    order.status === 'Pending Collection') ||
                (activeTab === 'Awaiting Sign-off' &&
                    order.action === 'Sign-off') ||
                (activeTab === 'Synced to EMR' &&
                    order.status === 'EMR Validated')

            return matchesSearch && matchesDivision && matchesPriority && matchesTab
            
        })

        const paginatedLabOrders = filteredLabOrders.slice(
                (currentPage - 1) * ordersPerPage,
                currentPage * ordersPerPage
        )

        const totalPages = Math.ceil(
                filteredLabOrders.length / ordersPerPage
        )

        const tabCounts = {
            all: labOrders.length,

            critical: labOrders.filter(
                (order) =>
                order.priority === 'STAT' ||
                order.priority === 'STAT / Critical'
            ).length,

            collection: labOrders.filter(
                (order) => order.status === 'Pending Collection'
            ).length,

            signOff: labOrders.filter(
                (order) => order.action === 'Sign-off'
            ).length,

            synced: labOrders.filter(
                (order) => order.status === 'EMR Validated'
            ).length
        }

        const criticalLabOrders = labOrders.filter(
            (order) =>
                order.resultFlag === 'Critical' &&
                order.result
        )

        const completedLabOrders = labOrders.filter(
            (order) =>
                order.status === 'Completed' &&
                order.signedOffAt
        )

        const calculateAverageTat = (orders, startField, endField) => {
            if (orders.length === 0) return 0

            const totalMinutes = orders.reduce((total, order) => {
                if (!order[startField] || !order[endField]) {
                    return total
                }

                const duration =
                    new Date(order[endField]).getTime() -
                    new Date(order[startField]).getTime()

                return total + Math.max(0, duration / 60000)
            }, 0)

            const validOrders = orders.filter(
                (order) => order[startField] && order[endField]
            )

            if (validOrders.length === 0) return 0

            return Math.round(totalMinutes / validOrders.length)
        }

        const averageTotalTat = calculateAverageTat(
            completedLabOrders,
            'createdAt',
            'signedOffAt'
        )

        const averageCollectionTat = calculateAverageTat(
            completedLabOrders,
            'collectedAt',
            'processingStartedAt'
        )

        const averageSignOffTat = calculateAverageTat(
            completedLabOrders,
            'resultEnteredAt',
            'signedOffAt'
        )

  return (
    <main className="laboratory-page">
      <div className="laboratory-header">
        <div className="laboratory-heading">
          <div className="laboratory-breadcrumb">
            <span>Hospital Operations</span>
            <span>›</span>
            <span>Diagnostic Informatics</span>
            <span>›</span>
            <strong>Clinical Laboratory</strong>
          </div>

          <h1>Clinical Laboratory & Specimen Diagnostics</h1>

          <p>
            Specimen accessioning, automated hematology,
            biochemistry and pathology operations.
          </p>
        </div>

        <div className="laboratory-header-actions">

            <button
                type="button"
                className="lab-secondary-button"
                onClick={handleExportQCLog}
            >
                Export QC Log
            </button>

            <button
                type="button"
                className="lab-primary-button"
                onClick={() => setIsQCModalOpen(true)}
            >
                + Add QC Record
            </button>

          <button
                type="button"
                className="lab-primary-button"
                onClick={() => {
                    setError('')
                    setIsOrderModalOpen(true)
                }}
                >
                + New Lab Test Order
            </button>
        </div>
      </div>

            <section className="lab-summary-grid">
                <div className="lab-summary-card">
                <span>Total Tests Processed</span>
                <h2>
                    {labOrders.filter(order => order.status === 'Completed').length}
                </h2>
                <small>↑ 12% vs avg</small>
                </div>

                <div className="lab-summary-card">
                <span>Pending Collection</span>
                <h2>
                    {labOrders.filter(order => order.status === 'Pending Collection').length}
                </h2>
                <small>Draw requests</small>
                </div>

                <div className="lab-summary-card">
                <span>In-Analysis Assays</span>
                <h2>
                    {labOrders.filter(order => order.status === 'In Analysis').length}
                </h2>
                <small>Across 6 Analyzers</small>
                </div>

                
            </section>

            <div className="lab-tat-dashboard">
                <div className="lab-tat-card">
                    <h3>Average Total TAT</h3>
                    <strong>{averageTotalTat} min</strong>
                    <p>Order Created to Sign-off</p>
                </div>

                <div className="lab-tat-card">
                    <h3>Average Collection TAT</h3>
                    <strong>{averageCollectionTat} min</strong>
                    <p>Collection to Processing</p>
                </div>

                <div className="lab-tat-card">
                    <h3>Average Sign-off TAT</h3>
                    <strong>{averageSignOffTat} min</strong>
                    <p>Result Entry to Sign-off</p>
                </div>

                <div className="lab-tat-card">
                    <h3>Completed Lab Orders</h3>
                    <strong>{completedLabOrders.length}</strong>
                    <p>Orders with signed-off results</p>
                </div>
            </div>

            <section className="lab-orders-section">
                <div className="lab-orders-tabs">
                <button
                    type="button"
                    className={`lab-tab ${activeTab === 'All Lab Orders' ? 'active' : ''}`}
                    onClick={() => handleTabChange('All Lab Orders')}
                >
                    All Lab Orders <span>{tabCounts.all}</span>
                </button>

                <button
                    type="button"
                    className={`lab-tab critical ${activeTab === 'STAT / Critical Queue' ? 'active' : ''}`}
                    onClick={() => handleTabChange('STAT / Critical Queue')}
                >
                    ✳ STAT / Critical Queue <span>{tabCounts.critical}</span>
                </button>

                <button
                    type="button"
                    className={`lab-tab ${activeTab === 'Sample Collection' ? 'active' : ''}`}
                    onClick={() => handleTabChange('Sample Collection')}
                >
                    Sample Collection <span>{tabCounts.collection}</span>
                </button>

                <button
                    type="button"
                    className={`lab-tab ${activeTab === 'Awaiting Sign-off' ? 'active' : ''}`}
                    onClick={() => handleTabChange('Awaiting Sign-off')}
                >
                    Awaiting Sign-off <span>{tabCounts.signOff}</span>
                </button>
                <button
                    type="button"
                    className={`lab-tab ${activeTab === 'Synced to EMR' ? 'active' : ''}`}
                    onClick={() => handleTabChange('Synced to EMR')}
                >
                    Synced to EMR <span>{tabCounts.synced}</span>
                </button>
                </div>

                <div className="lab-filters">
                    <div className="lab-search-box">
                        <span>⌕</span>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(event) => handleSearchChange(event.target.value)}
                            placeholder="Search test name, Specimen ID (#SPEC-), MRN, or Patient name..."
                        />
                    </div>

                    <select
                        aria-label="Filter by division"
                        value={selectedDivision}
                        onChange={(event) => handleDivisionChange(event.target.value)}
                    >
                        <option>All Divisions</option>
                        <option>Biochemistry</option>
                        <option>Hematology</option>
                        <option>Microbiology</option>
                        <option>Pathology</option>
                    </select>

                    <select
                        aria-label="Filter by priority"
                        value={selectedPriority}
                        onChange={(event) => handlePriorityChange(event.target.value)}
                    >
                        <option>All Tiers</option>
                        <option>Routine</option>
                        <option>STAT</option>
                        <option>Urgent</option>
                        <option>Critical</option>
                    </select>
                </div>

                <div className="lab-table-wrapper">
                    {isLoading && (
                        <p className="lab-message">Loading laboratory orders...</p>
                    )}

                    
                    <table className="lab-orders-table">
                        <thead>
                            <tr>
                                <th>Priority</th>
                                <th>Specimen ID / Tube</th>
                                <th>Patient & MRN</th>
                                <th>Ordered Assay / Results</th>
                                <th>Physician & Location</th>
                                <th>Diagnostic Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredLabOrders.length > 0 ? (
                                paginatedLabOrders.map((order) => (
                                <tr key={order.id}>
                                    <td>{order.priority}</td>
                                    <td>{order.specimen}</td>
                                    <td>
                                    <strong>{order.patient}</strong>
                                    <br />
                                    <small>{order.mrn}</small>
                                    </td>
                                    <td>{order.test}</td>
                                    <td>{order.doctor}</td>
                                    <td>{order.status}</td>
                                    <td>
                                        {order.status === 'Pending Collection' ? (
                                            <button
                                                type="button"
                                                onClick={() => handleCollectLabOrder(order.id)}
                                            >
                                                Collect
                                            </button>
                                        ) : order.status === 'Collected' ? (
                                            <button
                                                type="button"
                                                onClick={() => handleProcessLabOrder(order.id)}
                                            >
                                                Process
                                            </button>
                                        ) : order.status === 'In Analysis' ? (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedLabOrder(order)
                                                    setLabResult({
                                                        result: '',
                                                        resultUnit: '',
                                                        referenceRange: '',
                                                        resultRemarks: '',
                                                        resultFlag: 'Unclassified'
                                                    })
                                                    setIsResultModalOpen(true)
                                                }}
                                            >
                                                Enter Result
                                            </button>
                                        ) : order.status === 'Completed' ? (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedLabOrder(order)
                                                    setIsViewResultModalOpen(true)
                                                }}
                                            >
                                                View Result
                                            </button>
                                        ) : order.status === 'Awaiting Sign-off' ? (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedLabOrder(order)
                                                    setPathologistName('')
                                                    setIsSignOffModalOpen(true)
                                                }}
                                            >
                                                Sign-off
                                            </button>
                                        ) : (
                                            <span>{order.action}</span>
                                        )}
                                    </td>
                                </tr>
                                ))
                            ) : (
                                <tr>
                                <td colSpan="7" style={{ textAlign: 'center', padding: '25px' }}>
                                    No matching laboratory orders found.
                                </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="lab-pagination">
                    <span>
                        Showing {filteredLabOrders.length === 0
                            ? 0
                            : (currentPage - 1) * ordersPerPage + 1}
                        {' - '}
                        {Math.min(currentPage * ordersPerPage, filteredLabOrders.length)}
                        {' of '}
                        {filteredLabOrders.length} active clinical specimens
                    </span>

                    <div className="lab-pagination-controls">
                        <button
                            type="button"
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage((page) => page - 1)}
                        >
                            ‹
                        </button>

                        {Array.from({ length: totalPages }, (_, index) => (
                            <button
                                key={index + 1}
                                type="button"
                                className={currentPage === index + 1 ? 'active' : ''}
                                onClick={() => setCurrentPage(index + 1)}
                            >
                                {index + 1}
                            </button>
                        ))}

                        <button
                            type="button"
                            disabled={currentPage === totalPages || totalPages === 0}
                            onClick={() => setCurrentPage((page) => page + 1)}
                        >
                            ›
                        </button>
                    </div>
                </div>
            </section>

        

            <section className="lab-qc-section">
                <div className="lab-qc-heading">
                    <h3>Laboratory Quality Control Records</h3>
                    <span>{qcLogs.length} Records</span>
                </div>

                <div className="lab-table-wrapper">
                    <table className="lab-orders-table">
                        <thead>
                            <tr>
                                <th>Analyzer</th>
                                <th>Test</th>
                                <th>Control Level</th>
                                <th>Expected Value</th>
                                <th>Observed Value</th>
                                <th>QC Status</th>
                                <th>Performed By</th>
                                <th>Date & Time</th>
                            </tr>
                        </thead>

                        <tbody>
                            {qcLogs.length > 0 ? (
                                qcLogs.map((log) => (
                                    <tr key={log.id}>
                                        <td>{log.analyzerName}</td>
                                        <td>{log.testName}</td>
                                        <td>{log.controlLevel}</td>
                                        <td>{log.expectedValue || 'N/A'}</td>
                                        <td>{log.observedValue} {log.unit}</td>
                                        <td>{log.qcStatus}</td>
                                        <td>{log.performedBy}</td>
                                        <td>
                                            {log.performedAt
                                                ? new Date(log.performedAt).toLocaleString()
                                                : 'N/A'}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="8" style={{ textAlign: 'center' }}>
                                        No QC records available.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="lab-critical-panel">
                <div className="lab-critical-section-heading">
                    <div>
                        <h2>Critical Laboratory Results</h2>
                        <p>Critical results requiring clinical review and acknowledgement</p>
                    </div>
                    <span>{criticalLabOrders.length} Critical Orders</span>
                </div>

                <div className="lab-critical-orders-list">
                    {criticalLabOrders.length > 0 ? (
                        criticalLabOrders.map((order) => (
                            <article className="lab-critical-order-card" key={order.id}>

                                <div className="lab-patient-info">
                                    <div>
                                        <h3>{order.patient}</h3>
                                        <p>{order.mrn}</p>
                                        <small>Requesting Doctor: {order.doctor}</small>
                                    </div>
                                    <strong>{order.specimen}</strong>
                                </div>

                                <div className="lab-analyte-heading">
                                    <strong>Critical Laboratory Result</strong>
                                    <span>⚠ IMMEDIATE REVIEW REQUIRED</span>
                                </div>

                                <div className="lab-analyte-result">
                                    <div>
                                        <strong>{order.test}</strong>
                                        <span>CRITICAL</span>
                                    </div>

                                    <div className="lab-result-value">
                                        <strong>{order.result}</strong>
                                        <span>{order.resultUnit}</span>
                                        <div>
                                            <small>REFERENCE RANGE</small>
                                            <strong>{order.referenceRange || 'Not provided'}</strong>
                                        </div>
                                    </div>

                                    <small>
                                        Remarks: {order.resultRemarks || 'No remarks'}
                                    </small>
                                </div>

                                <div className="lab-delta-alert">
                                    <strong>⚠ Critical Result Alert</strong>
                                    <p>
                                        This result has been classified as Critical.
                                        Please review and follow the hospital's
                                        critical-value escalation protocol.
                                    </p>
                                </div>

                                <div className="lab-critical-actions">
                                    {order.criticalAcknowledgedAt ? (
                                        <div className="lab-acknowledged-card">
                                            <div className="lab-acknowledged-heading">
                                                <span>✓</span>
                                                <strong>CRITICAL ALERT ACKNOWLEDGED</strong>
                                            </div>

                                            <div className="lab-acknowledged-details">
                                                <div>
                                                    <small>ACKNOWLEDGED BY</small>
                                                    <strong>{order.criticalAcknowledgedBy}</strong>
                                                </div>

                                                <div>
                                                    <small>DATE & TIME</small>
                                                    <strong>
                                                        {new Date(order.criticalAcknowledgedAt).toLocaleString(
                                                            'en-GB',
                                                            {
                                                                day: '2-digit',
                                                                month: 'short',
                                                                year: 'numeric',
                                                                hour: '2-digit',
                                                                minute: '2-digit'
                                                            }
                                                        )}
                                                    </strong>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => handleAcknowledgeCritical(order.id)}
                                        >
                                            Acknowledge Critical Alert
                                        </button>
                                    )}
                                </div>

                            </article>
                        ))
                    ) : (
                        <p className="lab-message">
                            No critical laboratory results currently available.
                        </p>
                    )}
                </div>
            </section>


            {isOrderModalOpen && (
                <div className="lab-modal-overlay">
                    <div className="lab-order-modal">
                    <h2>New Lab Test Order</h2>
                    <p>Enter the details to create a new laboratory order.</p>

                    {error && (
                        <div className="lab-form-error">
                            <strong>⚠ Specimen ID Already Exists</strong>
                            <p>{error}</p>
                        </div>
                    )}

                    <form
                        className="lab-order-form"
                        onSubmit={handleCreateLabOrder}
                    >
                        
                        <label className="lab-patient-autocomplete">
                            Patient Name
                            <input
                                type="text"
                                placeholder="Search registered patient..."
                                value={newOrder.patient}
                                autoComplete="off"
                                onChange={(event) => {
                                    const value = event.target.value

                                    setNewOrder({
                                        ...newOrder,
                                        patient: value,
                                        mrn: ''
                                    })

                                    const matches = patients
                                        .filter((patient) =>
                                            patient.name.toLowerCase().includes(value.trim().toLowerCase())
                                        )
                                        .slice(0, 5)

                                    setPatientSuggestions(matches)
                                    setShowPatientSuggestions(value.trim().length > 0)
                                }}
                                onFocus={() => {
                                    if (newOrder.patient.trim()) {
                                        setShowPatientSuggestions(true)
                                    }
                                }}
                                required
                            />

                            {showPatientSuggestions && patientSuggestions.length > 0 && (
                                <div className="lab-patient-suggestions">
                                    {patientSuggestions.map((patient) => (
                                        <button
                                            key={patient.id}
                                            type="button"
                                            onClick={() => {
                                                setNewOrder({
                                                    ...newOrder,
                                                    patient: patient.name,
                                                    mrn: patient.medicalRecordNumber
                                                })

                                                setShowPatientSuggestions(false)
                                                setPatientSuggestions([])
                                            }}
                                        >
                                            <strong>{patient.name}</strong>
                                            <small>{patient.mrn}</small>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </label>


                        <label>
                        Patient MRN
                        <input
                            type="text"
                            placeholder="Enter patient MRN"
                            value={newOrder.mrn}
                            onChange={(event) =>
                                setNewOrder({ ...newOrder, mrn: event.target.value })
                            }
                            required
                        />
                        </label>

                        <label>
                        Specimen ID
                        <input
                            type="text"
                            placeholder="Enter specimen ID"
                            value={newOrder.specimen}
                            onChange={(event) =>
                                setNewOrder({ ...newOrder, specimen: event.target.value })
                            }
                            required
                        />
                        </label>

                        <label>
                        Test Name
                        <input
                            type="text"
                            placeholder="Enter laboratory test name"
                            value={newOrder.test}
                            onChange={(event) =>
                                setNewOrder({ ...newOrder, test: event.target.value })
                            }
                            required
                        />
                        </label>

                        <label>
                        Laboratory Division
                        <select
                            value={newOrder.division}
                            onChange={(event) =>
                                setNewOrder({ ...newOrder, division: event.target.value })
                            }
                            required
                        >
                            <option value="">Select division</option>
                            <option>Biochemistry</option>
                            <option>Hematology</option>
                            <option>Microbiology</option>
                            <option>Pathology</option>
                        </select>
                        </label>

                        <label>
                        Priority
                        <select
                            value={newOrder.priority}
                            onChange={(event) =>
                                setNewOrder({ ...newOrder, priority: event.target.value })
                            }
                            required
                        >
                            <option>Routine</option>
                            <option>STAT</option>
                            <option>Urgent</option>
                            <option>Critical</option>
                        </select>
                        </label>

                        
                        <label className="lab-patient-autocomplete">
                            Requesting Doctor
                            <input
                                type="text"
                                placeholder="Search registered doctor..."
                                value={newOrder.doctor}
                                autoComplete="off"
                                onChange={(event) => {
                                    const value = event.target.value

                                    setNewOrder({
                                        ...newOrder,
                                        doctor: value
                                    })

                                    const matches = doctors
                                        .filter((doctor) =>
                                            `${doctor.firstName} ${doctor.lastName}`
                                                .toLowerCase()
                                                .includes(value.trim().toLowerCase())
                                        )
                                        .slice(0, 5)

                                    setDoctorSuggestions(matches)
                                    setShowDoctorSuggestions(value.trim().length > 0)
                                }}
                                onFocus={() => {
                                    if (newOrder.doctor.trim()) {
                                        setShowDoctorSuggestions(true)
                                    }
                                }}
                                required
                            />

                            {showDoctorSuggestions && doctorSuggestions.length > 0 && (
                                <div className="lab-patient-suggestions">
                                    {doctorSuggestions.map((doctor) => (
                                        <button
                                            key={doctor.id}
                                            type="button"
                                            onClick={() => {
                                                setNewOrder({
                                                    ...newOrder,
                                                    doctor: `Dr. ${doctor.firstName} ${doctor.lastName}`
                                                })

                                                setShowDoctorSuggestions(false)
                                                setDoctorSuggestions([])
                                            }}
                                        >
                                            <strong>
                                                Dr. {doctor.firstName} {doctor.lastName}
                                            </strong>
                                            <small>{doctor.department}</small>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </label>


                        <div className="lab-modal-actions">
                        <button
                            type="button"
                            onClick={() => setIsOrderModalOpen(false)}
                        >
                            Cancel
                        </button>

                        <button type="submit">
                            Create Lab Order
                        </button>
                        </div>
                    </form>
                    </div>
                </div>
            )}

            {isQCModalOpen && (
                <div className="lab-modal-overlay">
                    <div className="lab-order-modal">
                        <h2>Add Laboratory QC Record</h2>
                        <p>Enter the quality control measurement details.</p>

                        <form
                            className="lab-order-form"
                            onSubmit={handleCreateQCLog}
                        >
                            <label>
                                Analyzer Name
                                <input
                                    type="text"
                                    value={newQCLog.analyzerName}
                                    onChange={(event) =>
                                        setNewQCLog({
                                            ...newQCLog,
                                            analyzerName: event.target.value
                                        })
                                    }
                                    required
                                />
                            </label>

                            <label>
                                Test Name
                                <input
                                    type="text"
                                    value={newQCLog.testName}
                                    onChange={(event) =>
                                        setNewQCLog({
                                            ...newQCLog,
                                            testName: event.target.value
                                        })
                                    }
                                    required
                                />
                            </label>

                            <label>
                                Control Level
                                <input
                                    type="text"
                                    value={newQCLog.controlLevel}
                                    onChange={(event) =>
                                        setNewQCLog({
                                            ...newQCLog,
                                            controlLevel: event.target.value
                                        })
                                    }
                                    placeholder="e.g. Level 1"
                                    required
                                />
                            </label>

                            <label>
                                Expected Value
                                <input
                                    type="text"
                                    value={newQCLog.expectedValue}
                                    onChange={(event) =>
                                        setNewQCLog({
                                            ...newQCLog,
                                            expectedValue: event.target.value
                                        })
                                    }
                                />
                            </label>

                            <label>
                                Observed Value
                                <input
                                    type="text"
                                    value={newQCLog.observedValue}
                                    onChange={(event) =>
                                        setNewQCLog({
                                            ...newQCLog,
                                            observedValue: event.target.value
                                        })
                                    }
                                    required
                                />
                            </label>

                            <label>
                                Unit
                                <input
                                    type="text"
                                    value={newQCLog.unit}
                                    onChange={(event) =>
                                        setNewQCLog({
                                            ...newQCLog,
                                            unit: event.target.value
                                        })
                                    }
                                />
                            </label>

                            <label>
                                QC Status
                                <select
                                    value={newQCLog.qcStatus}
                                    onChange={(event) =>
                                        setNewQCLog({
                                            ...newQCLog,
                                            qcStatus: event.target.value
                                        })
                                    }
                                    required
                                >
                                    <option value="Unclassified">Unclassified</option>
                                    <option value="Pass">Pass</option>
                                    <option value="Fail">Fail</option>
                                </select>
                            </label>

                            <label>
                                Performed By
                                <input
                                    type="text"
                                    value={newQCLog.performedBy}
                                    onChange={(event) =>
                                        setNewQCLog({
                                            ...newQCLog,
                                            performedBy: event.target.value
                                        })
                                    }
                                    required
                                />
                            </label>

                            <div className="lab-modal-actions">
                                <button
                                    type="button"
                                    onClick={() => setIsQCModalOpen(false)}
                                >
                                    Cancel
                                </button>

                                <button type="submit">
                                    Save QC Record
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {isResultModalOpen && selectedLabOrder && (
                <div className="lab-modal-overlay">
                    <div className="lab-order-modal">
                        <h2>Enter Laboratory Result</h2>

                        <p>
                            Patient: {selectedLabOrder.patient}
                            <br />
                            Test: {selectedLabOrder.test}
                            <br />
                            Specimen: {selectedLabOrder.specimen}
                        </p>

                        <form
                            className="lab-order-form"
                            onSubmit={handleSaveLabResult}
                        >
                            <label>
                                Test Result
                                <input
                                    type="text"
                                    value={labResult.result}
                                    onChange={(event) =>
                                        setLabResult({
                                            ...labResult,
                                            result: event.target.value
                                        })
                                    }
                                    placeholder="Enter test result"
                                    required
                                />
                            </label>

                            <label>
                                Result Unit
                                <input
                                    type="text"
                                    value={labResult.resultUnit}
                                    onChange={(event) =>
                                        setLabResult({
                                            ...labResult,
                                            resultUnit: event.target.value
                                        })
                                    }
                                    placeholder="e.g. mg/dL"
                                    required
                                />
                            </label>

                            <label>
                                Reference Range
                                <input
                                    type="text"
                                    value={labResult.referenceRange}
                                    onChange={(event) =>
                                        setLabResult({
                                            ...labResult,
                                            referenceRange: event.target.value
                                        })
                                    }
                                    placeholder="e.g. 70–100 mg/dL"
                                    required
                                />
                            </label>

                            <label>
                                Result Remarks
                                <textarea
                                    value={labResult.resultRemarks}
                                    onChange={(event) =>
                                        setLabResult({
                                            ...labResult,
                                            resultRemarks: event.target.value
                                        })
                                    }
                                    placeholder="Enter remarks..."
                                />
                            </label>

                            <label>
                                Result Classification
                                <select
                                    value={labResult.resultFlag}
                                    onChange={(event) =>
                                        setLabResult({
                                            ...labResult,
                                            resultFlag: event.target.value
                                        })
                                    }
                                    required
                                >
                                    <option value="Unclassified">Unclassified</option>
                                    <option value="Normal">Normal</option>
                                    <option value="Abnormal">Abnormal</option>
                                    <option value="Critical">Critical</option>
                                </select>
                            </label>

                            <div className="lab-modal-actions">
                                <button
                                    type="button"
                                    onClick={() => setIsResultModalOpen(false)}
                                >
                                    Cancel
                                </button>

                                <button type="submit">
                                    Save Result
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {isSignOffModalOpen && selectedLabOrder && (
                <div className="lab-modal-overlay">
                    <div className="lab-order-modal">
                        <h2>Pathologist Sign-off</h2>

                        <p>
                            Review and approve the laboratory result.
                        </p>

                        <div className="lab-signoff-details">
                            <p><strong>Patient:</strong> {selectedLabOrder.patient}</p>
                            <p><strong>Specimen:</strong> {selectedLabOrder.specimen}</p>
                            <p><strong>Test:</strong> {selectedLabOrder.test}</p>
                            <p><strong>Result:</strong> {selectedLabOrder.result} {selectedLabOrder.resultUnit}</p>
                            <p><strong>Reference Range:</strong> {selectedLabOrder.referenceRange}</p>
                        </div>

                        <form
                            className="lab-order-form"
                            onSubmit={(event) => {
                                event.preventDefault()
                                handleSignOffLabResult(
                                    selectedLabOrder.id,
                                    pathologistName.trim()
                                )
                            }}
                        >
                            <label>
                                Pathologist Name
                                <input
                                    type="text"
                                    placeholder="Enter pathologist name"
                                    value={pathologistName}
                                    onChange={(event) =>
                                        setPathologistName(event.target.value)
                                    }
                                    required
                                />
                            </label>

                            <div className="lab-modal-actions">
                                <button
                                    type="button"
                                    onClick={() => setIsSignOffModalOpen(false)}
                                >
                                    Cancel
                                </button>

                                <button type="submit">
                                    Approve & Sign-off
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {isCriticalAckModalOpen && selectedLabOrder && (
                <div className="lab-modal-overlay">
                    <div className="lab-order-modal">
                        <h2>Critical Alert Acknowledgement</h2>

                        <p>
                            Confirm that you have reviewed the critical result
                            and followed the hospital escalation protocol.
                        </p>

                        <div className="lab-signoff-details">
                            <p><strong>Patient:</strong> {selectedLabOrder.patient}</p>
                            <p><strong>Test:</strong> {selectedLabOrder.test}</p>
                            <p><strong>Result:</strong> {selectedLabOrder.result} {selectedLabOrder.resultUnit}</p>
                            <p><strong>Specimen:</strong> {selectedLabOrder.specimen}</p>
                        </div>

                        <form
                            className="lab-order-form"
                            onSubmit={handleSubmitCriticalAcknowledgement}
                        >
                            <label>
                                Acknowledged By
                                <input
                                    type="text"
                                    value={pathologistName}
                                    onChange={(event) =>
                                        setPathologistName(event.target.value)
                                    }
                                    placeholder="Enter your full name"
                                    required
                                />
                            </label>

                            <div className="lab-modal-actions">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsCriticalAckModalOpen(false)
                                        setSelectedLabOrder(null)
                                    }}
                                >
                                    Cancel
                                </button>

                                <button type="submit">
                                    Confirm Acknowledgement
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {isViewResultModalOpen && selectedLabOrder && (
                <div className="lab-modal-overlay">
                    <div className="lab-order-modal">
                        <h2>Laboratory Result Details</h2>

                        <div className="lab-signoff-details">
                            <p><strong>Patient:</strong> {selectedLabOrder.patient}</p>
                            <p><strong>MRN:</strong> {selectedLabOrder.mrn}</p>
                            <p><strong>Specimen:</strong> {selectedLabOrder.specimen}</p>
                            <p><strong>Test:</strong> {selectedLabOrder.test}</p>
                            <p>
                                <strong>Result:</strong>{' '}
                                {selectedLabOrder.result} {selectedLabOrder.resultUnit}
                            </p>
                            <p>
                                <strong>Reference Range:</strong>{' '}
                                {selectedLabOrder.referenceRange}
                            </p>
                            <p>
                                <strong>Remarks:</strong>{' '}
                                {selectedLabOrder.resultRemarks || 'No remarks'}
                            </p>
                            <p>
                                <strong>Result Classification:</strong>{' '}
                                {selectedLabOrder.resultFlag || 'Unclassified'}
                            </p>
                            <p>
                                <strong>Reviewed By:</strong>{' '}
                                {selectedLabOrder.reviewedBy}
                            </p>
                            <p>
                                <strong>Result Entered:</strong>{' '}
                                {selectedLabOrder.resultEnteredAt || 'N/A'}
                            </p>
                            <p>
                                <strong>Signed Off:</strong>{' '}
                                {selectedLabOrder.signedOffAt || 'N/A'}
                            </p>
                        </div>

                        <div className="lab-modal-actions">
                            <button
                                type="button"
                                onClick={handlePrintLabResult}
                            >
                                Print Report
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setIsViewResultModalOpen(false)
                                    setSelectedLabOrder(null)
                                }}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

    </main>
  )
}

export default Laboratory