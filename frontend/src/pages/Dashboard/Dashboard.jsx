import { useEffect, useState } from 'react'
import './Dashboard.css'





function Icon({ children }) {
  return <span className="material-symbols-outlined">{children}</span>
}

function Dashboard() {

  const [totalPatients, setTotalPatients] = useState(0)
  const [todayAppointments, setTodayAppointments] = useState(0)
  const [totalDoctors, setTotalDoctors] = useState(0)
  const [wards, setWards] = useState([])
  const [beds, setBeds] = useState([])
  const [appointments, setAppointments] = useState([])
  const [todayRevenue, setTodayRevenue] = useState(0)

  useEffect(() => {
      fetch('http://localhost:8080/api/payments')
          .then(response => {
              if (!response.ok) {
                  throw new Error('Failed to fetch payments')
              }
              return response.json()
          })
          .then(data => {
              const now = new Date()
              const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

              const revenue = data
                  .filter(payment => payment.paymentDate?.startsWith(today))
                  .reduce((total, payment) => total + Number(payment.amount || 0), 0)

              setTodayRevenue(revenue)
          })
          .catch(error => {
              console.error('Error fetching payments:', error)
          })
  }, [])

  useEffect(() => {
      fetch('http://localhost:8080/api/patients')
          .then(response => {
              if (!response.ok) {
                  throw new Error('Failed to fetch patients')
              }
              return response.json()
          })
          .then(data => {
              setTotalPatients(data.length)
          })
          .catch(error => {
              console.error('Error fetching patients:', error)
          })
  }, [])
  useEffect(() => {
      const today = new Date().toISOString().split('T')[0]

      fetch(`http://localhost:8080/api/appointments/date/${today}`)
          .then(response => {
              if (!response.ok) {
                  throw new Error('Failed to fetch appointments')
              }
              return response.json()
          })
          .then(data => {
              setTodayAppointments(data.length)
              setAppointments(data)
          })
          .catch(error => {
              console.error('Error fetching appointments:', error)
          })
  }, [])
  useEffect(() => {
      fetch('http://localhost:8080/api/doctors')
          .then(response => {
              if (!response.ok) {
                  throw new Error('Failed to fetch doctors')
              }
              return response.json()
          })
          .then(data => {
              setTotalDoctors(data.length)
          })
          .catch(error => {
              console.error('Error fetching doctors:', error)
          })
  }, [])
  useEffect(() => {
      fetch('http://localhost:8080/api/wards')
          .then(response => {
              if (!response.ok) {
                  throw new Error('Failed to fetch wards')
              }
              return response.json()
          })
          .then(data => {
              setWards(data)
          })
          .catch(error => {
              console.error('Error fetching wards:', error)
          })
  }, [])
  useEffect(() => {
      fetch('http://localhost:8080/api/beds')
          .then(response => {
              if (!response.ok) {
                  throw new Error('Failed to fetch beds')
              }
              return response.json()
          })
          .then(data => {
              setBeds(data)
          })
          .catch(error => {
              console.error('Error fetching beds:', error)
          })
    }, [])

    const totalBedCount = beds.length

    const occupiedBedCount = beds.filter(
        bed => bed.status === 'OCCUPIED'
    ).length

    const completedCount = appointments.filter(
      p => p.status?.toLowerCase() === 'completed'
    ).length

    const inConsultationCount = appointments.filter(
      p => p.status?.toLowerCase() === 'in consultation'
    ).length

    const pendingCount = appointments.filter(
      p => p.status?.toLowerCase() === 'pending'
    ).length

    return (
    <main id="overview" className="dashboard">
      <section className="kpi-grid">
        <article className="kpi-card accent-navy">
          <div className="kpi-top">
            <div><label>TOTAL PATIENTS</label><strong>{totalPatients.toLocaleString()}</strong></div>
            <span className="kpi-icon navy"><Icon>groups</Icon></span>
          </div>
          <div className="kpi-foot positive"><Icon>trending_up</Icon> +8.4% <span>vs last month</span></div>
        </article>

        <article className="kpi-card accent-teal">
          <div className="kpi-top">
            <div><label>TODAY'S APPOINTMENTS</label><strong>{todayAppointments}</strong></div>
            <span className="kpi-icon teal"><Icon>calendar_today</Icon></span>
          </div>
          <div className="mini-stats"><span>DONE <b>84</b></span><span>IN-CONSULT <b>38</b></span><span>PENDING <b>26</b></span></div>
        </article>

        <article className="kpi-card accent-blue">
          <div className="kpi-top">
            <div><label>DOCTORS ON-DUTY</label><strong>{totalDoctors}</strong></div>
            <span className="kpi-icon blue"><Icon>stethoscope</Icon></span>
          </div>
          <div className="kpi-foot"><span className="green-dot" /> 8 Wings Active <span className="right-note">6 on standby</span></div>
        </article>

        <article className="kpi-card accent-aqua">
          <div className="kpi-top">
            <div><label>TODAY'S REVENUE</label><strong>
                                                  Rs. {todayRevenue.toLocaleString('en-LK', {
                                                      minimumFractionDigits: 2,
                                                      maximumFractionDigits: 2
                                                  })}
                                              </strong></div>
            <span className="kpi-icon aqua"><Icon>payments</Icon></span>
          </div>
          <div className="kpi-foot positive"><Icon>trending_up</Icon> +12.3% <span>payments cleared today</span></div>
        </article>
      </section>

      <section className="main-grid">
        <div className="left-column">
          <article className="panel queue-panel" id="appointments">
            <div className="panel-heading">
              <div>
                <div className="heading-with-dot"><span className="live-dot" /><h2>Appointment Schedule &amp; Live Queue</h2></div>
                <p>Consultation schedule, patient records and triage tracking.</p>
              </div>
              <div className="panel-actions"><button><Icon>filter_list</Icon>Filter</button><button><Icon>download</Icon>Export</button></div>
            </div>

            <div className="queue-tabs">
              <button className="active">
                All Appointments ({appointments.length})
              </button>

              <button>
                In Consultation ({inConsultationCount})
              </button>

              <button>
                Lab Pending ({pendingCount})
              </button>

              <button>
                Completed ({completedCount})
              </button>
            </div>

            <div className="table-scroll">
              <table className="queue-table">
                <thead><tr><th>Patient Information</th><th>Physician &amp; Dept</th><th>Time Slot</th><th>Clinical Status</th><th>Actions</th></tr></thead>

                <tbody>
                  {appointments.map((p) => {
                    const patient = p.patient
                    const doctor = p.doctor

                    const initials = patient?.name
                      ? patient.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
                      : 'NA'

                    const tone = p.status?.toLowerCase() === 'completed' ? 'green' : 'muted'

                    return (
                    <tr key={p.id}>
                      <td>
                        <div className="patient-cell">
                          <span className={`patient-avatar ${tone}`}>{initials}</span>
                          <div>
                            <b>{patient?.name || 'Unknown Patient'}</b>
                            <small>
                              {patient?.age}y • {patient?.gender} • {patient?.medicalRecordNumber}
                            </small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <b>
                          Dr. {doctor?.firstName || ''} {doctor?.lastName || ''}
                        </b>
                        <small>{doctor?.department || 'N/A'}</small>
                      </td>
                      <td>
                        <b>{p.appointmentTime || 'N/A'}</b>
                        <small>Today's schedule</small>
                      </td>
                      <td>
                        <span className={`status ${tone}`}>
                          {p.status || 'Confirmed'}
                        </span>
                      </td>
                      <td><div className="row-actions"><button>EMR</button><button>View</button></div></td>
                    </tr>
                  )})}
                </tbody>
              </table>
            </div>

            <div className="table-footer">
              <span>
                Showing {appointments.length} of {appointments.length} patient consultations
              </span>
              <span>‹ &nbsp; 1 / 1 &nbsp; ›</span>
            </div>
          </article>

          <article className="panel chart-panel">
            <div className="panel-heading">
              <div><h2>Departmental Inflow &amp; Admission Overview</h2><p>Weekly admissions and hospital revenue summary</p></div>
              <span className="period-pill">This week⌄</span>
            </div>
            <div className="chart-legend"><span><i className="legend-navy" /> Admissions</span><span><i className="legend-teal" /> Revenue (Rs. '000)</span><span><i className="legend-line" /> Capacity trend</span></div>
            <div className="bar-chart">
              {[{d:'Mon',a:66,r:53},{d:'Tue',a:78,r:68},{d:'Wed',a:88,r:82},{d:'Thu',a:60,r:56},{d:'Fri',a:72,r:64},{d:'Sat',a:46,r:39},{d:'Sun',a:34,r:28}].map((v) => (
                <div className="bar-group" key={v.d}><div className="bars"><i style={{height:`${v.a}%`}}/><i style={{height:`${v.r}%`}}/></div><small>{v.d}</small></div>
              ))}
            </div>
            <div className="chart-summary">
              <div><Icon>bed</Icon><span>General Ward Inflow<b>142 Inpatients</b></span></div>
              <div><Icon>emergency</Icon><span>Emergency Triage<b>36 Incoming / Shift</b></span></div>
              <div><Icon>receipt</Icon><span>Average Patient Bill<b>Rs. 8,679.00</b></span></div>
            </div>
          </article>
        </div>

        <div className="right-column">
          <article className="panel alerts-panel">
            <div className="alerts-heading"><div><span className="live-dot red-dot" /><h2>Critical Hospital Alerts</h2></div><b>3 STAT</b></div>
            <div className="alert-list">
              <div className="alert-card critical"><div className="alert-meta">STAT LAB REQUEST <small>12m ago</small></div><b>Urgent laboratory result review</b><p>Patient record • ICU</p><button>Acknowledge</button></div>
              <div className="alert-card pharmacy"><div className="alert-meta">PHARMACY STOCK LOW <small>28m ago</small></div><b>Medicine stock below threshold</b><p>Pharmacy inventory alert</p><button>Review stock</button></div>
              <div className="alert-card surgery"><div className="alert-meta">INPATIENT UPDATE <small>14:30 Today</small></div><b>Ward admission requires preparation</b><p>Inpatient management</p><button>View details</button></div>
            </div>
          </article>

          <article className="panel occupancy-panel">
            <div className="panel-heading"><div><h2>Ward &amp; Bed Occupancy</h2><p>Capacity utilization across facility</p></div><b className="occupancy-total">
              {occupiedBedCount}/{totalBedCount}</b>
            </div>
            <div className="ward-list">
              {wards.map((w) => {
                const wardBeds = beds.filter(
                    bed => bed.ward?.id === w.id
                )

                const occupied = wardBeds.filter(
                    bed => bed.status === 'OCCUPIED'
                ).length

                const total = w.totalBeds || wardBeds.length

                const pct = total > 0
                    ? Math.round((occupied / total) * 100)
                    : 0


                return (
                <div className="ward" key={w.name}>
                  <div><b>{w.name}</b><strong>{pct}% <small>({occupied}/{total})</small></strong></div>
                  <div className="progress"><i className={w.color} style={{width:`${pct}%`}} /></div>
                  </div>
                )
            })}
            </div>
            <div className="beds-cleared"><Icon>meeting_room</Icon><span>Beds Cleared Today: <b>18</b></span><a href="#billing">View wards →</a></div>
          </article>

          <article className="panel operations-panel">
            <h2>Immediate Operations</h2>
            <div className="operations-grid">
              <button className="op-primary"><Icon>person_add</Icon><b>Register Patient</b><small>Create patient record</small></button>
              <button className="op-teal"><Icon>add_alarm</Icon><b>Book Appointment</b><small>Schedule consultation</small></button>
              <button><Icon>receipt_long</Icon><b>Billing / Invoice</b><small>Generate patient bill</small></button>
              <button><Icon>airline_seat_flat</Icon><b>Admit to Ward</b><small>Assign room &amp; bed</small></button>
            </div>
          </article>
        </div>
      </section>

      <footer className="dashboard-footer">Hospital Management System · Clinical Operations Dashboard</footer>
    </main>
  )
}

export default Dashboard
