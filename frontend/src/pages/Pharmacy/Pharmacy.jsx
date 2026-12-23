import { useState, useEffect } from 'react'
import './Pharmacy.css'
import { api } from "../../services/api";


function Pharmacy() {
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('All Categories')
    const [selectedStockLevel, setSelectedStockLevel] = useState('All Stock Levels')
    const [activeTab, setActiveTab] = useState('dispensing')
    const [isDispenseModalOpen, setIsDispenseModalOpen] = useState(false)
    const [isConfirmDispenseModalOpen, setIsConfirmDispenseModalOpen] = useState(false)
    const [isStockModalOpen, setIsStockModalOpen] = useState(false)
    const [isMedicineModalOpen, setIsMedicineModalOpen] = useState(false)
    const [medicineForm, setMedicineForm] = useState({
        name: '',
        brand: '',
        category: '',
        strength: '',
        dosageForm: '',
        reorderLevel: ''
    });
    const [isPurchaseOrderModalOpen, setIsPurchaseOrderModalOpen] = useState(false)
    const [purchaseOrderForm, setPurchaseOrderForm] = useState({
        poNumber: '',
        supplierName: '',
        medicine: '',
        orderQuantity: '',
        unitCost: ''
    });
    const [stockForm, setStockForm] = useState({
        supplierName: '',
        medicine: '',
        batchNumber: '',
        quantity: '',
        unitCost: '',
        expiryDate: '',
    })
    const [dispensedPrescriptions, setDispensedPrescriptions] = useState([])
    const [prescriptionQueue, setPrescriptionQueue] = useState([]);
    const [purchaseOrders, setPurchaseOrders] = useState([]);

    const [dispenseForm, setDispenseForm] = useState({
        patientName: '',
        prescriptionId: '',
        medicine: '',
        dosage: '',
        frequency: '',
        duration: '',
        quantity: '',
        instructions: ''
    })

    const [patients, setPatients] = useState([]);
    const [admissions, setAdmissions] = useState([]);
    const filteredPatients = patients.filter((patient) =>
        patient.name?.toLowerCase().includes(
            dispenseForm.patientName.toLowerCase()
        )
    );

    const [medicines, setMedicines] = useState([
        {
            id: 1,
            name: 'Ceftriaxone 1g IV Vial',
            brand: 'Rocephin · Powder for Solution',
            category: 'Anti-infective',
            stock: '12 Vials',
            unitCost: 'Rs. 14.80',
            lot: 'B-99214A',
            expiry: 'Nov 2025',
            status: 'Critical Low',
            stockLevel: 'Critical Stock',
            stockClass: 'stock-critical',
            badgeClass: 'critical',
        },
        {
            id: 2,
            name: 'Metformin HCl 500mg',
            brand: 'Glucophage · Oral Tablet',
            category: 'Endocrine',
            stock: '1,420 Tabs',
            unitCost: 'Rs. 0.18',
            lot: 'LOT-48821',
            expiry: 'Jun 2026',
            status: 'Healthy Stock',
            stockLevel: 'Healthy Stock',
            stockClass: 'stock-healthy',
            badgeClass: 'healthy',
        },
        {
            id: 3,
            name: 'Fentanyl Citrate 50mcg/mL',
            brand: 'Sublimaze · 2ml Ampoule',
            category: 'Schedule II Narcotic',
            stock: '45 Amps',
            unitCost: 'Rs. 4.25',
            lot: 'SCH2-7819',
            expiry: 'Dec 2025',
            status: 'Secured Normal',
            stockLevel: 'Healthy Stock',
            stockClass: '',
            badgeClass: 'secured',
        },
        {
            id: 4,
            name: 'Atorvastatin Calcium 20mg',
            brand: 'Lipitor · Film-coated Tablet',
            category: 'Cardiovascular',
            stock: '820 Tabs',
            unitCost: 'Rs. 0.42',
            lot: 'B-10382',
            expiry: 'Aug 2026',
            status: 'Healthy Stock',
            stockLevel: 'Healthy Stock',
            stockClass: 'stock-healthy',
            badgeClass: 'healthy',
        },
        {
            id: 5,
            name: 'Norepinephrine 4mg/4mL',
            brand: 'Levophed · Emergency Vasopressor',
            category: 'Emergency / ICU',
            stock: '2 Amps',
            unitCost: 'Rs. 32.50',
            lot: 'NE-8902',
            expiry: 'Expires in 18d',
            status: 'Critical Shortage',
            stockLevel: 'Critical Stock',
            stockClass: 'stock-critical',
            badgeClass: 'critical',
        },
        {
            id: 6,
            name: 'Amox/Clav 875/125mg',
            brand: 'Augmentin · Oral Tablet',
            category: 'Antibacterial',
            stock: '35 Bottles',
            unitCost: 'Rs. 18.90',
            lot: 'LOT-77319',
            expiry: 'Feb 2026',
            status: 'Low Stock',
            stockLevel: 'Low Stock',
            stockClass: 'stock-low',
            badgeClass: 'low',
        },
    ])

    const [medicineBatches, setMedicineBatches] = useState([]);
    const formularyValuation = medicineBatches.reduce(
        (total, batch) =>
            total + (Number(batch.availableQuantity) * Number(batch.unitCost)),
        0
    );
    const [lowStockBatches, setLowStockBatches] = useState([]);
    const [expiringBatches, setExpiringBatches] = useState([]);
    const [expiredBatches, setExpiredBatches] = useState([]);
    const estimatedValueAtRisk = expiringBatches.reduce(
        (total, batch) =>
            total + (Number(batch.availableQuantity) * Number(batch.unitCost)),
        0
    );

    const [toast, setToast] = useState(null);
    const [batchNumberError, setBatchNumberError] = useState('');
    const [editingMedicineId, setEditingMedicineId] = useState(null);
    const [newUnitPrice, setNewUnitPrice] = useState('');

    const showToast = (message, type = 'success') => {
        setToast({ message, type });

        setTimeout(() => {
            setToast(null);
        }, 3000);
    };

    useEffect(() => {
        const loadMedicines = async () => {
            try {
                const data = await api.get('/medicines/active');
                setMedicines(data);
            } catch (error) {
                console.error('Failed to load medicines:', error);
                alert('Failed to load medicines from the server.');
            }
        };

        loadMedicines();
    }, []);

    useEffect(() => {
        const loadMedicineBatches = async () => {
            try {
                const data = await api.get('/medicine-batches');
                setMedicineBatches(data);
            } catch (error) {
                console.error('Failed to load medicine batches:', error);
                alert('Failed to load medicine batches.');
            }
        };

        loadMedicineBatches();
    }, []);

    useEffect(() => {
        const loadLowStockBatches = async () => {
            try {
                const data = await api.get('/medicine-batches/low-stock');
                console.log('Low stock batches:', data);
                setLowStockBatches(data);
            } catch (error) {
                console.error('Failed to load low stock batches:', error);
                showToast('Failed to load low stock batches.', 'error');
            }
        };

        loadLowStockBatches();
    }, []);

    useEffect(() => {
        const loadExpiringBatches = async () => {
            try {
                const data = await api.get('/medicine-batches/expiring');
                console.log('Expiring batches:', data);
                setExpiringBatches(data);
            } catch (error) {
                console.error('Failed to load expiring batches:', error);
                showToast('Failed to load expiring batches.', 'error');
            }
        };

        loadExpiringBatches();
    }, []);

    useEffect(() => {
        const loadExpiredBatches = async () => {
            try {
                const data = await api.get('/medicine-batches/expired');
                setExpiredBatches(data);
            } catch (error) {
                console.error('Failed to load expired batches:', error);
                showToast('Failed to load expired batches.', 'error');
            }
        };

        loadExpiredBatches();
    }, []);

    useEffect(() => {
        const loadDispensedHistory = async () => {
            try {
                const data = await api.get('/medicine-dispensings');

                setDispensedPrescriptions(data.map((item) => ({
                    ...item,
                    medicine: item.medicine.name,
                    date: new Date(item.dispensedAt).toLocaleDateString(),
                })));
            } catch (error) {
                console.error('Failed to load dispensing history:', error);
                showToast('Failed to load dispensing history.', 'error');
            }
        };

        loadDispensedHistory();
    }, []);

    useEffect(() => {
        const loadPatients = async () => {
            try {
                const data = await api.get('/patients');
                console.log('First patient details:', data[0]);
                setPatients(data);
            } catch (error) {
                console.error('Failed to load patients:', error);
                showToast('Failed to load patients.', 'error');
            }
        };

        loadPatients();
    }, []);

    useEffect(() => {
        const loadAdmissions = async () => {
            try {
                const data = await api.get('/admissions');
                setAdmissions(data);
                console.log('Admissions:', data);
            } catch (error) {
                console.error('Failed to load admissions:', error);
                showToast('Failed to load admissions.', 'error');
            }
        };

        loadAdmissions();
    }, []);

    useEffect(() => {
        const loadPrescriptionQueue = async () => {
            try {
                const data = await api.get('/patients/1/prescriptions/all');
                setPrescriptionQueue(data);
            } catch (error) {
                console.error('Failed to load prescription queue:', error);
                showToast('Failed to load prescription queue.', 'error');
            }
        };

        loadPrescriptionQueue();
    }, []);

    useEffect(() => {
        const loadPurchaseOrders = async () => {
            try {
                const data = await api.get('/purchase-orders');
                setPurchaseOrders(data);
            } catch (error) {
                console.error('Failed to load purchase orders:', error);
                showToast('Failed to load purchase orders.', 'error');
            }
        };

        loadPurchaseOrders();
    }, []);

    const today = new Date();
    const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    const medicinesWithStock = medicines.map((medicine) => {
        const batches = medicineBatches.filter(
            (batch) =>
                batch.medicine.id === medicine.id &&
                batch.expiryDate >= todayString
        );

        const totalStock = batches.reduce(
            (total, batch) => total + batch.availableQuantity,
            0
        );

        const latestBatch = batches[0];

        const isLowStock = totalStock <= medicine.reorderLevel;

        const stockStatus = totalStock === 0
            ? 'Critical Stock'
            : isLowStock
                ? 'Low Stock'
                : 'Healthy Stock';

        return {
            ...medicine,
            stock: totalStock,
            status: stockStatus,
            stockLevel: stockStatus,
            stockClass: stockStatus === 'Critical Stock'
                ? 'stock-critical'
                : stockStatus === 'Low Stock'
                    ? 'stock-low'
                    : 'stock-healthy',
            badgeClass: stockStatus === 'Critical Stock'
                ? 'critical'
                : stockStatus === 'Low Stock'
                    ? 'low'
                    : 'healthy',
            unitCost: latestBatch
                ? `Rs. ${Number(latestBatch.unitCost).toFixed(2)}`
                : 'N/A',
                unitPriceValue: Number(medicine.unitPrice || 0),
                unitPrice: `Rs. ${Number(medicine.unitPrice || 0).toFixed(2)}`,
            lot: latestBatch?.batchNumber || 'N/A',
            expiry: latestBatch?.expiryDate || 'N/A',
        };
    });

    const filteredMedicines = medicinesWithStock.filter((medicine) => {
        const matchesSearch =
            medicine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            medicine.brand.toLowerCase().includes(searchTerm.toLowerCase())

        const matchesCategory =
            selectedCategory === 'All Categories' ||
            medicine.category === selectedCategory

        const matchesStockLevel =
            selectedStockLevel === 'All Stock Levels' ||
            medicine.stockLevel === selectedStockLevel

        return matchesSearch && matchesCategory && matchesStockLevel
    })

    const pendingPrescriptionCount = prescriptionQueue.filter(
        (prescription) =>
            !prescription.status || prescription.status === 'PENDING'
    ).length;

    const zeroStockMedicineCount = medicinesWithStock.filter(
        (medicine) => medicine.stock === 0
    ).length;

    const handleDispensePrescription = async (event) => {
        event.preventDefault();

        const {
            patientName,
            medicine,
            dosage,
            instructions
        } = dispenseForm;

        console.log('Prescription Form Data:', dispenseForm);

        if (!patientName || !medicine || !dosage) {
            showToast('Please complete all required fields.', 'error');
            return;
        }

        const selectedPatient = patients.find(
            (patient) => patient.name === patientName
        );

        if (!selectedPatient) {
            showToast('Please select a valid patient.', 'error');
            return;
        }

        try {
            const prescription = await api.post(
                `/patients/${selectedPatient.id}/prescriptions`,
                {
                    medicineName: medicine,
                    dosage,
                    frequency: dispenseForm.frequency,
                    duration: dispenseForm.duration,
                    instructions,
                    doctorName: 'Pharmacist',
                    prescriptionDate: todayString,
                    status: 'PENDING'
                }
            );

            const updatedQueue = await api.get('/patients/1/prescriptions/all');
            setPrescriptionQueue(updatedQueue);

            setDispenseForm({
                patientName: '',
                prescriptionId: '',
                medicine: '',
                dosage: '',
                frequency: '',
                duration: '',
                quantity: '',
                instructions: ''
            });

            setIsDispenseModalOpen(false);

            showToast('Prescription added to dispensing queue successfully!');
        } catch (error) {
            showToast(error.message || 'Failed to add prescription.', 'error');
        }
    };

    const handleConfirmDispensing = async (event) => {
        event.preventDefault();

        const selectedPatient = patients.find(
            (patient) => patient.name === dispenseForm.patientName
        );

        const selectedAdmission = admissions.find(
            (admission) =>
                admission.patient?.id === selectedPatient?.id &&
                admission.status === 'ADMITTED'
        );

        const selectedMedicine = medicines.find(
            (medicine) => medicine.name === dispenseForm.medicine
        );

        if (
            !selectedPatient ||
            !selectedAdmission ||
            !selectedMedicine ||
            !dispenseForm.prescriptionId ||
            !dispenseForm.quantity ||
            Number(dispenseForm.quantity) <= 0
        ) {
            showToast('Please check all dispensing details.', 'error');
            return;
        }

        try {
            await api.post('/medicine-dispensings', {
                patient: { id: selectedPatient.id },
                admission: { id: selectedAdmission.id },
                patientName: dispenseForm.patientName,
                prescriptionId: `RX-${dispenseForm.prescriptionId}`,
                medicine: { id: selectedMedicine.id },
                dosage: dispenseForm.dosage,
                quantity: Number(dispenseForm.quantity),
                instructions: dispenseForm.instructions
            });

            await api.put(
                `/patients/1/prescriptions/${dispenseForm.prescriptionId}/status`,
                { status: 'DISPENSED' }
            );

            const updatedQueue = await api.get('/patients/1/prescriptions/all');
            const updatedBatches = await api.get('/medicine-batches');
            const updatedHistory = await api.get('/medicine-dispensings');

            setPrescriptionQueue(updatedQueue);
            setMedicineBatches(updatedBatches);
            setDispensedPrescriptions(updatedHistory.map((item) => ({
                ...item,
                medicine: item.medicine.name,
                date: new Date(item.dispensedAt).toLocaleDateString()
            })));

            setIsConfirmDispenseModalOpen(false);
            showToast('Prescription dispensed successfully!');
        } catch (error) {
            showToast(error.message || 'Failed to dispense prescription.', 'error');
        }
    };

    const handleReceiveStock = async (event) => {
        event.preventDefault()

        const {
            supplierName,
            medicine,
            batchNumber,
            quantity,
            unitCost,
            expiryDate,
        } = stockForm

        if (
            !supplierName.trim() ||
            !medicine ||
            !batchNumber.trim() ||
            !quantity ||
            !unitCost ||
            !expiryDate
        ) {
            alert('Please complete all required fields.')
            return
        }

        const selectedMedicine = medicines.find(
            (item) => item.name === medicine
        )

        if (!selectedMedicine) {
            alert('Medicine not found.')
            return
        }

        const receivedQuantity = Number(quantity)
        const receivedCost = Number(unitCost)

        if (
            !Number.isInteger(receivedQuantity) ||
            receivedQuantity <= 0 ||
            !Number.isFinite(receivedCost) ||
            receivedCost < 0
        ) {
            alert('Please enter valid quantity and unit cost.')
            return
        }


        try {
            await api.post('/medicine-batches', {
                medicine: {
                    id: selectedMedicine.id
                },
                supplierName,
                batchNumber,
                receivedQuantity,
                unitCost: receivedCost,
                expiryDate
            });

            const updatedBatches = await api.get('/medicine-batches');
            setMedicineBatches(updatedBatches);

        } catch (error) {
            if (error.message.includes('Batch number already exists')) {
                setBatchNumberError('This batch number already exists.');
            }

            showToast(
                error.message || 'Failed to receive stock.',
                'error'
            );
            return;
        }

        setStockForm({
            supplierName: '',
            medicine: '',
            batchNumber: '',
            quantity: '',
            unitCost: '',
            expiryDate: '',
        })

        setIsStockModalOpen(false)

        showToast('Stock shipment received successfully!', 'success');
    }

    const handleCreatePurchaseOrder = async (event) => {
        event.preventDefault();

        const { poNumber, supplierName, medicine, orderQuantity, unitCost } = purchaseOrderForm;

        const selectedMedicine = medicines.find(
            (item) => item.name === medicine
        );

        if (!poNumber.trim() || !supplierName.trim() || !selectedMedicine ||
            !orderQuantity || Number(orderQuantity) <= 0 ||
            unitCost === '' || Number(unitCost) < 0) {
            showToast('Please complete all required fields.', 'error');
            return;
        }

        try {
            await api.post('/purchase-orders', {
                poNumber,
                supplierName,
                medicine: { id: selectedMedicine.id },
                orderQuantity: Number(orderQuantity),
                unitCost: Number(unitCost),
                status: 'PENDING'
            });

            const updatedOrders = await api.get('/purchase-orders');
            setPurchaseOrders(updatedOrders);

            setPurchaseOrderForm({
                poNumber: '',
                supplierName: '',
                medicine: '',
                orderQuantity: '',
                unitCost: ''
            });

            setIsPurchaseOrderModalOpen(false);
            showToast('Purchase Order created successfully!');
        } catch (error) {
            showToast(error.message || 'Failed to create Purchase Order.', 'error');
        }
    };

    const handleUpdatePurchaseOrderStatus = async (orderId, status) => {
        try {
            await api.put(`/purchase-orders/${orderId}/status`, {
                status
            });

            const updatedOrders = await api.get('/purchase-orders');
            setPurchaseOrders(updatedOrders);

            showToast(
                status === 'APPROVED'
                    ? 'Purchase order approved successfully!'
                    : 'Purchase order rejected successfully!'
            );
        } catch (error) {
            showToast(
                error.message || 'Failed to update purchase order status.',
                'error'
            );
        }
    };

    const handleUpdateUnitPrice = async (medicineId) => {
        const price = Number(newUnitPrice);

        if (newUnitPrice === '' || !Number.isFinite(price) || price < 0) {
            showToast('Please enter a valid unit price.', 'error');
            return;
        }

        try {
            await api.put(`/medicines/${medicineId}`, {
                unitPrice: price
            });

            const updatedMedicines = await api.get('/medicines/active');
            setMedicines(updatedMedicines);

            setEditingMedicineId(null);
            setNewUnitPrice('');

            showToast('Medicine unit price updated successfully!');
        } catch (error) {
            showToast(error.message || 'Failed to update unit price.', 'error');
        }
    };

    const handleAddMedicine = async (event) => {
        event.preventDefault();

        const { name, brand, category, strength, dosageForm, reorderLevel } = medicineForm;

        if (
            !name.trim() ||
            !brand.trim() ||
            !category.trim() ||
            !strength.trim() ||
            !dosageForm.trim() ||
            reorderLevel === '' ||
            Number(reorderLevel) < 0
        ) {
            showToast('Please complete all required fields.', 'error');
            return;
        }

        try {
            await api.post('/medicines', {
                name,
                brand,
                category,
                strength,
                dosageForm,
                reorderLevel: Number(reorderLevel),
                active: true
            });

            const updatedMedicines = await api.get('/medicines/active');
            setMedicines(updatedMedicines);

            setMedicineForm({
                name: '',
                brand: '',
                category: '',
                strength: '',
                dosageForm: '',
                reorderLevel: ''
            });

            setIsMedicineModalOpen(false);
            showToast('Medicine added successfully!');
        } catch (error) {
            showToast(error.message || 'Failed to add medicine.', 'error');
        }
    };

  return (
    <main className="pharmacy-page">

        {toast && (
            <div className={`pharmacy-toast ${toast.type}`}>
                <span className="pharmacy-toast-icon">
                    {toast.type === 'success' ? '✓' : '✕'}
                </span>

                <span className="pharmacy-toast-message">
                    {toast.message}
                </span>
            </div>
        )}

        {isStockModalOpen && (
            <div className="pharmacy-modal-overlay">
                <div className="pharmacy-modal">
                <div className="pharmacy-modal-header">
                    <div>
                    <h2>Receive Stock Shipment</h2>
                    <p>Enter incoming medicine stock details</p>
                    </div>

                    <button
                    type="button"
                    onClick={() => setIsStockModalOpen(false)}
                    >
                    ✕
                    </button>
                </div>

                <form
                    className="pharmacy-modal-form"
                    onSubmit={handleReceiveStock}
                >
                    <label>
                    Supplier Name
                    <input
                        type="text"
                        placeholder="Enter supplier name"
                        value={stockForm.supplierName}
                        onChange={(event) =>
                            setStockForm({
                            ...stockForm,
                            supplierName: event.target.value,
                            })
                        }
                    />
                    </label>

                    <label>
                    Medicine
                    <select
                        value={stockForm.medicine}
                        onChange={(event) =>
                            setStockForm({
                            ...stockForm,
                            medicine: event.target.value,
                            })
                        }
                    >
                        <option value="" disabled>Select medicine</option>

                        {medicines.map((medicine) => (
                            <option key={medicine.id} value={medicine.name}>
                            {medicine.name}
                            </option>
                        ))}
                    </select>
                    </label>

                    <label>
                    Batch Number
                    <input
                        type="text"
                        placeholder="Enter batch number"
                        value={stockForm.batchNumber}
                        onChange={(event) => {
                            setStockForm({
                                ...stockForm,
                                batchNumber: event.target.value,
                            });
                            setBatchNumberError('');
                        }}
                    />
                    {batchNumberError && (
                        <small style={{ color: '#dc2626', fontSize: '12px' }}>
                            {batchNumberError}
                        </small>
                    )}
                    </label>

                    <label>
                    Received Quantity
                    <input
                        type="number"
                        min="1"
                        placeholder="Enter quantity"
                        value={stockForm.quantity}
                        onChange={(event) =>
                            setStockForm({
                            ...stockForm,
                            quantity: event.target.value,
                            })
                        }
                    />
                    </label>

                    <label>
                    Unit Cost (LKR)
                    <input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="Enter unit cost"
                        value={stockForm.unitCost}
                        onChange={(event) =>
                            setStockForm({
                            ...stockForm,
                            unitCost: event.target.value,
                            })
                        }
                    />
                    </label>

                    <label>
                    Expiry Date
                    <input
                        type="date"
                        value={stockForm.expiryDate}
                        onChange={(event) =>
                            setStockForm({
                            ...stockForm,
                            expiryDate: event.target.value,
                            })
                        }
                    />
                    </label>

                    <div className="pharmacy-modal-actions">
                    <button
                        type="button"
                        onClick={() => setIsStockModalOpen(false)}
                    >
                        Cancel
                    </button>

                    <button type="submit" className="primary">
                        Confirm Stock Receipt
                    </button>
                    </div>
                </form>
                </div>
            </div>
        )}

        {isMedicineModalOpen && (
            <div className="pharmacy-modal-overlay">
                <div className="pharmacy-modal">
                    <div className="pharmacy-modal-header">
                        <div>
                            <h2>Add New Medicine</h2>
                            <p>Enter medicine information</p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setIsMedicineModalOpen(false)}
                        >
                            ✕
                        </button>
                    </div>

                    <form
                        className="pharmacy-modal-form"
                        onSubmit={handleAddMedicine}
                    >
                        <label>
                            Medicine Name
                            <input
                                type="text"
                                placeholder="e.g. Paracetamol"
                                value={medicineForm.name}
                                onChange={(event) => setMedicineForm({
                                    ...medicineForm,
                                    name: event.target.value
                                })}
                                required
                            />
                        </label>

                        <label>
                            Brand
                            <input
                                type="text"
                                placeholder="e.g. Panadol"
                                value={medicineForm.brand}
                                onChange={(event) => setMedicineForm({
                                    ...medicineForm,
                                    brand: event.target.value
                                })}
                                required
                            />
                        </label>

                        <label>
                            Category
                            <input
                                type="text"
                                placeholder="e.g. Analgesic"
                                value={medicineForm.category}
                                onChange={(event) => setMedicineForm({
                                    ...medicineForm,
                                    category: event.target.value
                                })}
                                required
                            />
                        </label>

                        <label>
                            Strength
                            <input
                                type="text"
                                placeholder="e.g. 500mg"
                                value={medicineForm.strength}
                                onChange={(event) => setMedicineForm({
                                    ...medicineForm,
                                    strength: event.target.value
                                })}
                                required
                            />
                        </label>

                        <label>
                            Dosage Form
                            <select
                                value={medicineForm.dosageForm}
                                onChange={(event) => setMedicineForm({
                                    ...medicineForm,
                                    dosageForm: event.target.value
                                })}
                                required
                            >
                                <option value="">Select dosage form</option>
                                <option value="Tablet">Tablet</option>
                                <option value="Capsule">Capsule</option>
                                <option value="Syrup">Syrup</option>
                                <option value="Injection">Injection</option>
                                <option value="Cream">Cream</option>
                                <option value="Drops">Drops</option>
                            </select>
                        </label>

                        <label>
                            Reorder Level
                            <input
                                type="number"
                                min="0"
                                placeholder="e.g. 50"
                                value={medicineForm.reorderLevel}
                                onChange={(event) => setMedicineForm({
                                    ...medicineForm,
                                    reorderLevel: event.target.value
                                })}
                                required
                            />
                        </label>

                        <div className="pharmacy-modal-actions">
                            <button
                                type="button"
                                onClick={() => setIsMedicineModalOpen(false)}
                            >
                                Cancel
                            </button>

                            <button type="submit" className="primary">
                                Save Medicine
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}

        {isPurchaseOrderModalOpen && (
            <div className="pharmacy-modal-overlay">
                <div className="pharmacy-modal">
                    <div className="pharmacy-modal-header">
                        <div>
                            <h2>Create Purchase Order</h2>
                            <p>Enter supplier and medicine order details</p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setIsPurchaseOrderModalOpen(false)}
                        >
                            ✕
                        </button>
                    </div>

                    <form
                        className="pharmacy-modal-form"
                        onSubmit={handleCreatePurchaseOrder}
                    >
                       <label>
                            PO Number
                            <input
                                type="text"
                                placeholder="e.g. PO-2026-002"
                                value={purchaseOrderForm.poNumber}
                                onChange={(event) => setPurchaseOrderForm({
                                    ...purchaseOrderForm,
                                    poNumber: event.target.value
                                })}
                                required
                            />
                        </label>

                        <label>
                            Supplier Name
                            <input
                                type="text"
                                placeholder="Enter supplier name"
                                value={purchaseOrderForm.supplierName}
                                onChange={(event) => setPurchaseOrderForm({
                                    ...purchaseOrderForm,
                                    supplierName: event.target.value
                                })}
                                required
                            />
                        </label>

                        <label>
                            Medicine
                            <select
                                value={purchaseOrderForm.medicine}
                                onChange={(event) => setPurchaseOrderForm({
                                    ...purchaseOrderForm,
                                    medicine: event.target.value
                                })}
                                required
                            >
                                <option value="">Select medicine</option>
                                {medicines.map((medicine) => (
                                    <option key={medicine.id} value={medicine.name}>
                                        {medicine.name} {medicine.strength}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label>
                            Order Quantity
                            <input
                                type="number"
                                min="1"
                                placeholder="Enter quantity"
                                value={purchaseOrderForm.orderQuantity}
                                onChange={(event) => setPurchaseOrderForm({
                                    ...purchaseOrderForm,
                                    orderQuantity: event.target.value
                                })}
                                required
                            />
                        </label>

                        <label>
                            Unit Cost (LKR)
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                placeholder="Enter unit cost"
                                value={purchaseOrderForm.unitCost}
                                onChange={(event) => setPurchaseOrderForm({
                                    ...purchaseOrderForm,
                                    unitCost: event.target.value
                                })}
                                required
                            />
                        </label>

                        <div className="pharmacy-modal-actions">
                            <button
                                type="button"
                                onClick={() => setIsPurchaseOrderModalOpen(false)}
                            >
                                Cancel
                            </button>

                            <button type="submit" className="primary">
                                Create Purchase Order
                            </button>
                        </div> 
                    </form>
                </div>
            </div>
        )}

        {isDispenseModalOpen && (
            <div className="pharmacy-modal-overlay">
                <div className="pharmacy-modal">
                <div className="pharmacy-modal-header">
                    <div>
                    <h2>Add New Prescription</h2>
                    <p>Enter prescription and medicine details</p>
                    </div>

                    <button
                    type="button"
                    onClick={() => setIsDispenseModalOpen(false)}
                    >
                    ✕
                    </button>
                </div>

                <form
                    className="pharmacy-modal-form"
                    onSubmit={handleDispensePrescription}
                >
                    <label>
                        Patient Name

                        <div style={{ position: 'relative' }}>
                            <input
                                type="text"
                                placeholder="Enter patient name"
                                value={dispenseForm.patientName}
                                onChange={(event) =>
                                    setDispenseForm({
                                        ...dispenseForm,
                                        patientName: event.target.value,
                                    })
                                }
                            />

                            {dispenseForm.patientName.trim() &&
                                filteredPatients.length > 0 &&
                                !patients.some(
                                    (patient) => patient.name === dispenseForm.patientName
                                ) && (
                                <div className="patient-suggestions">
                                    {filteredPatients.map((patient) => (
                                        <div
                                            key={patient.id}
                                            className="patient-suggestion-item"
                                            onClick={() => {
                                                setDispenseForm({
                                                    ...dispenseForm,
                                                    patientName: patient.name,
                                                });
                                            }}
                                        >
                                            <strong>{patient.name}</strong>
                                            <small>{patient.medicalRecordNumber}</small>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </label>

                    <label>
                    Medicine
                    <select
                        value={dispenseForm.medicine}
                        onChange={(event) =>
                            setDispenseForm({
                            ...dispenseForm,
                            medicine: event.target.value,
                            })
                        }
                    >
                        <option value="" disabled>Select medicine</option>

                        {medicines.map((medicine) => (
                            <option key={medicine.id} value={medicine.name}>
                            {medicine.name}
                            </option>
                        ))}
                    </select>
                    </label>

                    <label>
                        Dosage
                        <input
                            type="text"
                            placeholder="e.g. 500mg"
                            value={dispenseForm.dosage}
                            onChange={(event) =>
                                setDispenseForm({
                                    ...dispenseForm,
                                    dosage: event.target.value,
                                })
                            }
                        />
                    </label>

                    <label>
                        Quantity
                        <input
                            type="number"
                            min="1"
                            placeholder="Enter quantity"
                            value={dispenseForm.quantity}
                            onChange={(event) =>
                                setDispenseForm({
                                    ...dispenseForm,
                                    quantity: event.target.value,
                                })
                            }
                        />
                    </label>

                    <label>
                        Frequency
                        <input
                            type="text"
                            placeholder="e.g. Twice daily"
                            value={dispenseForm.frequency}
                            onChange={(event) =>
                                setDispenseForm({
                                    ...dispenseForm,
                                    frequency: event.target.value,
                                })
                            }
                        />
                    </label>

                    <label>
                        Duration
                        <input
                            type="text"
                            placeholder="e.g. 7 days"
                            value={dispenseForm.duration}
                            onChange={(event) =>
                                setDispenseForm({
                                    ...dispenseForm,
                                    duration: event.target.value,
                                })
                            }
                        />
                    </label>

                    <label>
                    Instructions
                    <textarea
                        placeholder="Enter dispensing instructions"
                        value={dispenseForm.instructions}
                        onChange={(event) =>
                            setDispenseForm({
                            ...dispenseForm,
                            instructions: event.target.value,
                            })
                        }
                    />
                    </label>

                    <div className="pharmacy-modal-actions">
                    <button
                        type="button"
                        onClick={() => setIsDispenseModalOpen(false)}
                    >
                        Cancel
                    </button>

                    <button type="submit" className="primary">
                        Add to Dispensing Queue
                    </button>
                    </div>
                </form>
                </div>
            </div>
        )}

        {isConfirmDispenseModalOpen && (
            <div className="pharmacy-modal-overlay">
                <div className="pharmacy-modal">
                    <div className="pharmacy-modal-header">
                        <div>
                            <h2>Confirm Dispensing</h2>
                            <p>Review prescription details and enter dispensing quantity</p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setIsConfirmDispenseModalOpen(false)}
                        >
                            ✕
                        </button>
                    </div>

                    <form
                        className="pharmacy-modal-form"
                        onSubmit={handleConfirmDispensing}
                    >
                        <label>
                            Patient Name
                            <input type="text" value={dispenseForm.patientName} readOnly />
                        </label>

                        <label>
                            Prescription ID
                            <input type="text" value={`RX-${dispenseForm.prescriptionId}`} readOnly />
                        </label>

                        <label>
                            Medicine
                            <input type="text" value={dispenseForm.medicine} readOnly />
                        </label>

                        <label>
                            Dosage
                            <input type="text" value={dispenseForm.dosage} readOnly />
                        </label>

                        <label>
                            Quantity to Dispense
                            <input
                                type="number"
                                min="1"
                                placeholder="Enter quantity"
                                value={dispenseForm.quantity}
                                onChange={(event) =>
                                    setDispenseForm({
                                        ...dispenseForm,
                                        quantity: event.target.value
                                    })
                                }
                                required
                            />
                        </label>

                        <label>
                            Instructions
                            <textarea
                                value={dispenseForm.instructions}
                                readOnly
                            />
                        </label>

                        <div className="pharmacy-modal-actions">
                            <button
                                type="button"
                                onClick={() => setIsConfirmDispenseModalOpen(false)}
                            >
                                Cancel
                            </button>

                            <button type="submit" className="primary">
                                Confirm Dispensing
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}


        <div className="pharmacy-header">
            <div>
                <p className="pharmacy-breadcrumb">
                    Hospital Operations &gt; Pharmacy Inventory
                </p>

                <h1>Pharmacy Formulary & Prescription Dispensing</h1>

                <p>
                    Unit-dose automation, prescription management and stock control.
                </p>
            </div>

            <div className="pharmacy-header-actions">
                <button
                    type="button"
                    onClick={() => setIsStockModalOpen(true)}
                    >
                    Receive Stock Shipment
                </button>
                <button
                    type="button"
                    onClick={() => setIsMedicineModalOpen(true)}
                >
                    + Add New Medicine
                </button>
                <button
                    type="button"
                    className="primary"
                    onClick={() => setIsDispenseModalOpen(true)}
                >
                    Dispense Prescription
                </button>
            </div>
        </div>

        <div className="pharmacy-summary-grid">

            <div className="pharmacy-summary-card">
                <span>Prescription Queue</span>
                <h2>{pendingPrescriptionCount} <small>Orders Pending</small></h2>
                <p>42 STAT · 32 Outpatient · 10 Discharge</p>
            </div>

            <div className="pharmacy-summary-card">
                <span>Formulary Valuation</span>
                <h2>
                    Rs. {formularyValuation.toLocaleString('en-LK', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                    })}
                </h2>
                <p>{medicines.length} Active Medicines</p>
            </div>

            <div className="pharmacy-summary-card alert-card">
                <span>Stock Alert Triggers</span>
                <h2>
                    {lowStockBatches.length}
                    <small> Low Stock Batches</small>
                </h2>
                <div>
                    <span>Expired Stock Alerts</span>
                    <h2>
                        {expiredBatches.length}
                        <small> Expired Batches</small>
                    </h2>
                </div>
                <p>{zeroStockMedicineCount} Critical Zero Stock Items</p>
            </div>

            <div className="pharmacy-summary-card expiry-card">
                <span>Batch Expiry Watch</span>
                <h2>{expiringBatches.length} <small>Batches under 30 days</small></h2>
                <p>
                    Estimated Value at Risk: Rs.{' '}
                    {estimatedValueAtRisk.toLocaleString('en-LK', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                    })}
                </p>
            </div>

        </div>

        <div className="pharmacy-tabs-section">
            <div className="pharmacy-tabs">
                <button
                    type="button"
                    className={activeTab === 'dispensing' ? 'active' : ''}
                    onClick={() => setActiveTab('dispensing')}
                >
                    Dispensing Queue <span>{pendingPrescriptionCount}</span>
                </button>

                <button
                    type="button"
                    className={activeTab === 'formulary' ? 'active' : ''}
                    onClick={() => setActiveTab('formulary')}
                >
                    Formulary & Stock <span>{medicines.length}</span>
                </button>

                <button
                    type="button"
                    className={activeTab === 'expiring' ? 'active' : ''}
                    onClick={() => setActiveTab('expiring')}
                >
                    Expiring & Recalls <span>{expiringBatches.length}</span>
                </button>

                <button
                    type="button"
                    className={activeTab === 'orders' ? 'active' : ''}
                    onClick={() => setActiveTab('orders')}
                >
                    Automated POs <span>{purchaseOrders.length}</span>
                </button>

                <button
                    type="button"
                    className={activeTab === 'history' ? 'active' : ''}
                    onClick={() => setActiveTab('history')}
                    >
                    Dispensed History <span>{dispensedPrescriptions.length}</span>
                </button>
            </div>

            <div className="pharmacy-filters">
                <input
                    type="text"
                    placeholder="Search medicine..."
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                />

                <select
                    value={selectedCategory}
                    onChange={(event) => setSelectedCategory(event.target.value)}
                >
                    <option>All Categories</option>
                    <option>Anti-infective</option>
                    <option>Endocrine</option>
                    <option>Cardiovascular</option>
                    <option>Emergency / ICU</option>
                    <option>Antibacterial</option>
                </select>

                <select
                    value={selectedStockLevel}
                    onChange={(event) => setSelectedStockLevel(event.target.value)}
                >
                    <option>All Stock Levels</option>
                    <option>Healthy Stock</option>
                    <option>Low Stock</option>
                    <option>Critical Stock</option>
                </select>
            </div>


            {activeTab === 'dispensing' && (
                <div className="pharmacy-stock-section">
                    <div className="pharmacy-stock-heading">
                    <h2>Prescription Dispensing Queue</h2>
                    <span>{pendingPrescriptionCount} Pending Prescriptions</span>
                    </div>

                    <div className="pharmacy-table-wrapper">
                    <table className="pharmacy-stock-table">
                        <thead>
                            <tr>
                                <th>Prescription ID</th>
                                <th>Patient Name</th>
                                <th>Medicine</th>
                                <th>Prescribed By</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {prescriptionQueue.length > 0 ? (
                                prescriptionQueue
                                    .filter((prescription) => !prescription.status || prescription.status === 'PENDING')
                                    .map((prescription) => (
                                    <tr
                                        key={prescription.id}
                                    >
                                        <td>RX-{prescription.id}</td>
                                        <td>{prescription.patient?.name || 'N/A'}</td>
                                        <td>{prescription.medicineName || 'N/A'}</td>
                                        <td>{prescription.doctorName || 'N/A'}</td>
                                        <td>Normal</td>
                                        <td>
                                            <span className="stock-badge low">
                                                {prescription.status || 'PENDING'}
                                            </span>
                                        </td>

                                        <td>
                                            <button
                                                type="button"
                                                className="pharmacy-dispense-btn"
                                                onClick={() => {
                                                    setDispenseForm({
                                                        patientName: prescription.patient?.name || '',
                                                        prescriptionId: String(prescription.id),
                                                        medicine: prescription.medicineName || '',
                                                        dosage: prescription.dosage || '',
                                                        frequency: prescription.frequency || '',
                                                        duration: prescription.duration || '',
                                                        quantity: '',
                                                        instructions: prescription.instructions || '',
                                                    });
                                                    setIsConfirmDispenseModalOpen(true);
                                                }}
                                            >
                                                Dispense
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="pharmacy-empty-state">
                                        No prescriptions found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                    </div>
                </div>
            )}

            {activeTab === 'expiring' && (
                <div className="pharmacy-stock-section">
                    <div className="pharmacy-stock-heading">
                        <h2>Expiring Batches & Product Recalls</h2>
                        <span>{expiringBatches.length} Batches Under Review</span>
                    </div>

                    <div className="pharmacy-table-wrapper">
                        <table className="pharmacy-stock-table">
                            <thead>
                                <tr>
                                    <th>Medicine</th>
                                    <th>Batch Number</th>
                                    <th>Expiry Date</th>
                                    <th>Available Stock</th>
                                    <th>Risk Level</th>
                                </tr>
                            </thead>

                            <tbody>
                                {expiringBatches.length > 0 ? (
                                    expiringBatches.map((batch) => (
                                        <tr key={batch.id}>
                                            <td>{batch.medicine.name}</td>
                                            <td>{batch.batchNumber}</td>
                                            <td>{batch.expiryDate}</td>
                                            <td>{batch.availableQuantity}</td>
                                            <td>
                                                <span className="stock-badge low">
                                                    Expiring Soon
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="pharmacy-empty-state">
                                            No expiring batches found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {activeTab === 'expiring' && (
                <div className="pharmacy-stock-section">
                <div className="pharmacy-stock-heading">
                    <h2>Expired Medicine Batches</h2>
                    <span>{expiredBatches.length} Expired Batches</span>
                </div>

                <div className="pharmacy-table-wrapper">
                    <table className="pharmacy-stock-table">
                        <thead>
                            <tr>
                                <th>Medicine</th>
                                <th>Batch Number</th>
                                <th>Expiry Date</th>
                                <th>Available Stock</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {expiredBatches.length > 0 ? (
                                expiredBatches.map(batch => (
                                    <tr key={batch.id}>
                                        <td>{batch.medicine.name}</td>
                                        <td>{batch.batchNumber}</td>
                                        <td>{batch.expiryDate}</td>
                                        <td className="stock-low">
                                            {batch.availableQuantity}
                                        </td>
                                        <td>
                                            <span className="stock-badge low">
                                                Expired
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="pharmacy-empty-state">
                                        No expired batches found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                </div>
            )}

            {activeTab === 'orders' && (
                <div className="pharmacy-stock-section">
                    <div className="pharmacy-stock-heading">
                        <h2>Automated Purchase Orders</h2>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <span>
                                {purchaseOrders.filter((order) => order.status === 'PENDING').length}
                                {' '}Purchase Orders Pending
                            </span>

                            <button
                                type="button"
                                className="po-create-btn"
                                onClick={() => setIsPurchaseOrderModalOpen(true)}
                            >
                                + Create Purchase Order
                            </button>
                        </div>
                    </div>

                    <div className="pharmacy-table-wrapper">
                    <table className="pharmacy-stock-table">
                        <thead>
                        <tr>
                            <th>PO Number</th>
                            <th>Supplier</th>
                            <th>Medicine</th>
                            <th>Order Quantity</th>
                            <th>Order Date</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                        </thead>

                        <tbody>
                            {purchaseOrders.length > 0 ? (
                                purchaseOrders.map((order) => (
                                    <tr key={order.id}>
                                        <td>{order.poNumber}</td>
                                        <td>{order.supplierName}</td>
                                        <td>
                                            {order.medicine?.name || 'N/A'}
                                            {order.medicine?.strength
                                                ? ` ${order.medicine.strength}`
                                                : ''}
                                        </td>
                                        <td>{order.orderQuantity}</td>
                                        <td>{order.orderDate}</td>
                                        <td>
                                            <span className={`stock-badge ${
                                                order.status === 'APPROVED'
                                                    ? 'healthy'
                                                    : order.status === 'PENDING'
                                                        ? 'low'
                                                        : 'critical'
                                            }`}>
                                                {order.status}
                                            </span>
                                        </td>

                                        <td>
                                            {order.status === 'PENDING' ? (
                                                <div style={{ display: 'flex', gap: '8px' }}>
                                                    <button
                                                        type="button"
                                                        className="po-approve-btn"
                                                        onClick={() =>
                                                            handleUpdatePurchaseOrderStatus(order.id, 'APPROVED')
                                                        }
                                                    >
                                                        Approve
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="po-reject-btn"
                                                        onClick={() =>
                                                            handleUpdatePurchaseOrderStatus(order.id, 'REJECTED')
                                                        }
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            ) : (
                                                <span>—</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="pharmacy-empty-state">
                                        No purchase orders found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                    </div>
                </div>
            )}

            {activeTab === 'history' && (
                <div className="pharmacy-stock-section">
                    <div className="pharmacy-stock-heading">
                    <h2>Dispensed Prescriptions History</h2>
                    <span>{dispensedPrescriptions.length} Records</span>
                    </div>

                    <div className="pharmacy-table-wrapper">
                    <table className="pharmacy-stock-table">
                        <thead>
                            <tr>
                                <th>Prescription ID</th>
                                <th>Patient Name</th>
                                <th>Medicine</th>
                                <th>Dosage</th>
                                <th>Quantity</th>
                                <th>Dispensed Date</th>
                            </tr>
                        </thead>

                        <tbody>
                        {dispensedPrescriptions.length > 0 ? (
                            dispensedPrescriptions.map((prescription) => (
                            <tr key={prescription.id}>
                                <td>{prescription.prescriptionId}</td>
                                <td>{prescription.patientName}</td>
                                <td>{prescription.medicine}</td>
                                <td>{prescription.dosage}</td>
                                <td>{prescription.quantity}</td>
                                <td>{prescription.date}</td>
                            </tr>
                            ))
                        ) : (
                            <tr>
                            <td colSpan="6" className="pharmacy-empty-state">
                                No dispensed prescriptions found.
                            </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                    </div>
                </div>
            )}

            
            {activeTab === 'formulary' && (
                <div className="pharmacy-stock-section formulary-layout">

                    <div className="pharmacy-stock-heading">
                        <div>
                            <h2>Medicine Inventory</h2>
                            <p>View medicine details, available quantities and stock status.</p>
                        </div>
                        <span>{filteredMedicines.length} Medicines</span>
                    </div>

                    {lowStockBatches.length > 0 && (
                        <div className="low-stock-panel">
                            <div className="low-stock-panel-header">
                                <div>
                                    <h3>Low Stock Alerts</h3>
                                    <p>These batches need stock replenishment.</p>
                                </div>
                                <span className="stock-badge low">
                                    {lowStockBatches.length} Batches
                                </span>
                            </div>

                            <div className="pharmacy-table-wrapper">
                                <table className="pharmacy-stock-table">
                                    <thead>
                                        <tr>
                                            <th>Medicine</th>
                                            <th>Batch Number</th>
                                            <th>Available Quantity</th>
                                            <th>Reorder Level</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {lowStockBatches.map((batch) => (
                                            <tr key={batch.id}>
                                                <td><strong>{batch.medicine.name}</strong></td>
                                                <td>{batch.batchNumber}</td>
                                                <td className="stock-low">
                                                    {batch.availableQuantity}
                                                </td>
                                                <td>{batch.medicine.reorderLevel}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    <div className="formulary-table-panel">
                        <div className="formulary-table-heading">
                            <div>
                                <h3>Active Medicines</h3>
                                <p>Medicine details and current stock availability.</p>
                            </div>
                        </div>

                        <div className="pharmacy-table-wrapper">
                            <table className="pharmacy-stock-table">
                                <thead>
                                    <tr>
                                        <th>Medicine & Strength</th>
                                        <th>Category</th>
                                        <th>Available Stock</th>
                                        <th>Unit Cost</th>
                                        <th>Unit Price</th>
                                        <th>Batch & Expiry</th>
                                        <th>Stock Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredMedicines.length > 0 ? (
                                        filteredMedicines.map((medicine) => (
                                            <tr key={medicine.id}>
                                                <td>
                                                    <strong>{medicine.name}</strong>
                                                    <small>{medicine.brand}</small>
                                                </td>
                                                <td>{medicine.category}</td>
                                                <td className={medicine.stockClass}>
                                                    <strong>{medicine.stock}</strong>
                                                    <small>Units available</small>
                                                </td>
                                                <td>{medicine.unitCost}</td>
                                                
                                                
                                                <td>
                                                    {editingMedicineId === medicine.id ? (
                                                        <div className="unit-price-edit">
                                                            <input
                                                                type="number"
                                                                min="0"
                                                                step="0.01"
                                                                value={newUnitPrice}
                                                                onChange={(event) => setNewUnitPrice(event.target.value)}
                                                                className="unit-price-input"
                                                            />
                                                            <button
                                                                type="button"
                                                                className="unit-price-save"
                                                                onClick={() => handleUpdateUnitPrice(medicine.id)}
                                                            >
                                                                Save
                                                            </button>
                                                            <button
                                                                type="button"
                                                                className="unit-price-cancel"
                                                                onClick={() => {
                                                                    setEditingMedicineId(null);
                                                                    setNewUnitPrice('');
                                                                }}
                                                            >
                                                                Cancel
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <div className="unit-price-display">
                                                            <span>{medicine.unitPrice}</span>
                                                            <button
                                                                type="button"
                                                                className="unit-price-edit-btn"
                                                                onClick={() => {
                                                                    setEditingMedicineId(medicine.id);
                                                                    setNewUnitPrice(String(medicine.unitPriceValue ?? 0));
                                                                }}
                                                            >
                                                                Edit
                                                            </button>
                                                        </div>
                                                    )}
                                                </td>


                                                <td>
                                                    {medicine.lot}
                                                    <small>{medicine.expiry}</small>
                                                </td>
                                                <td>
                                                    <span className={`stock-badge ${medicine.badgeClass}`}>
                                                        {medicine.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="6" className="pharmacy-empty-state">
                                                No medicines found matching your filters.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                </div>
            )}


        </div>
    </main>
  )
}

export default Pharmacy