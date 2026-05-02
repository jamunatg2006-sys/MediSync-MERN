import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Brain,
  CalendarClock,
  CheckCircle,
  FileText,
  Search,
  Stethoscope,
  TestTube,
  UserCircle,
  Users
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getTimeAgo } from '../utils/timeIntelligence';
import {
  buildMissedAlerts,
  buildNextActions,
  buildSmartSummary,
  findDuplicateTests,
  getDoctorStats,
  getLatestConsultation,
  getPatientName,
  getProgression
} from '../utils/doctorIntelligence';
import '../styles/DoctorDashboard.css';

const API_URL = 'http://localhost:5000/api';
const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'followups', label: 'Follow-ups', icon: CalendarClock },
  { id: 'patients', label: 'Patients', icon: Users },
  { id: 'insights', label: 'Insights', icon: Brain },
  { id: 'tests', label: 'Tests', icon: TestTube },
  { id: 'reports', label: 'Reports', icon: FileText },
  { id: 'profile', label: 'Profile', icon: UserCircle }
];

const emptyConsultation = {
  symptoms: '',
  notes: '',
  tests: [{ testName: '', result: '' }]
};

const riskClass = (risk) => `risk-${String(risk || 'LOW').toLowerCase()}`;

const DoctorDashboard = () => {
  const { user, token } = useAuth();
  const [activeSection, setActiveSection] = useState('dashboard');
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [profile, setProfile] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [consultation, setConsultation] = useState(emptyConsultation);

  useEffect(() => {
    if (token) axios.defaults.headers.common.Authorization = `Bearer ${token}`;
  }, [token]);

  const fetchDoctorData = async ({ quiet = false } = {}) => {
    if (!token) return;

    try {
      if (!quiet) setLoading(true);
      setError('');
      const [patientsResponse, profileResponse] = await Promise.all([
        axios.get(`${API_URL}/doctor/patients`),
        // axios.get(`${API_URL}/doctor/profile`)
      ]);

      const nextPatients = patientsResponse.data.success ? patientsResponse.data.data : [];
      setPatients(nextPatients);
      if (profileResponse.data.success) setProfile(profileResponse.data.data);

      setSelectedPatient((current) => {
        if (!nextPatients.length) return null;
        if (!current) return nextPatients[0];
        return nextPatients.find((patient) => patient._id === current._id) || nextPatients[0];
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load doctor dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctorData();
    const timer = setInterval(() => fetchDoctorData({ quiet: true }), 30000);
    return () => clearInterval(timer);
  }, [token]);

  const fetchPatientDetails = async (patientId) => {
    try {
      const response = await axios.get(`${API_URL}/doctor/patient/${patientId}`);
      if (response.data.success) setSelectedPatient(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load patient details.');
    }
  };

  const stats = useMemo(() => getDoctorStats(patients), [patients]);
  const missedAlerts = useMemo(() => buildMissedAlerts(patients), [patients]);
  const filteredPatients = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return patients;
    return patients.filter((patient) =>
      getPatientName(patient).toLowerCase().includes(term) ||
      patient._id?.toLowerCase().includes(term)
    );
  }, [patients, searchTerm]);

  const selectedSummary = selectedPatient ? buildSmartSummary(selectedPatient) : '';
  const selectedActions = selectedPatient ? buildNextActions(selectedPatient) : [];
  const selectedProgression = selectedPatient ? getProgression(selectedPatient) : { label: 'Stable', tone: 'stable', delta: 0 };
  const duplicateTests = selectedPatient ? findDuplicateTests(selectedPatient) : [];
  const allDuplicateTests = useMemo(() => patients.flatMap((patient) =>
    findDuplicateTests(patient).map((test) => ({ ...test, patient }))
  ), [patients]);

  const addTestField = () => {
    setConsultation({
      ...consultation,
      tests: [...consultation.tests, { testName: '', result: '' }]
    });
  };

  const updateTest = (index, field, value) => {
    setConsultation({
      ...consultation,
      tests: consultation.tests.map((test, testIndex) =>
        testIndex === index ? { ...test, [field]: value } : test
      )
    });
  };

  const submitConsultation = async (event) => {
    event.preventDefault();
    if (!selectedPatient) return;
    setSaving(true);

    try {
      const symptoms = consultation.symptoms.split(',').map((symptom) => symptom.trim()).filter(Boolean);
      const tests = consultation.tests
        .map((test) => ({ testName: test.testName.trim(), result: test.result.trim() }))
        .filter((test) => test.testName);

      await axios.post(`${API_URL}/doctor/consultation`, {
        patientId: selectedPatient._id,
        symptoms,
        notes: consultation.notes.trim(),
        tests
      });

      setConsultation(emptyConsultation);
      await fetchDoctorData({ quiet: true });
      await fetchPatientDetails(selectedPatient._id);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add consultation.');
    } finally {
      setSaving(false);
    }
  };

  const selectPatient = async (patient, section = activeSection) => {
    setSelectedPatient(patient);
    setActiveSection(section);
    await fetchPatientDetails(patient._id);
  };

  if (loading) {
    return (
      <main className="doctor-loading">
        <span className="doctor-loader" />
        <p>Loading clinical workspace...</p>
      </main>
    );
  }

  return (
    <main className="doctor-dashboard-shell">
      <div className="doctor-bg" />
      <div className="doctor-container">
        <header className="doctor-header">
          <div>
            <p className="doctor-eyebrow">MediSync AI Clinical Console</p>
            <h1>Doctor Dashboard</h1>
            <span>{user?.name || profile?.doctor?.name || 'Doctor'} · Real-time assigned patient intelligence</span>
          </div>
        </header>

        <nav className="doctor-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={activeSection === item.id ? 'active' : ''}
              onClick={() => setActiveSection(item.id)}
            >
              <item.icon size={17} />
              {item.label}
            </button>
          ))}
        </nav>

        {error && <div className="doctor-error">{error}</div>}

        {activeSection === 'dashboard' && (
          <section className="doctor-section">
            <SummaryCards stats={stats} />
            <div className="doctor-two-column">
              <MissedAlerts alerts={missedAlerts} onOpen={(patient) => selectPatient(patient, 'patients')} />
              <PatientSnapshot patients={patients} onOpen={(patient) => selectPatient(patient, 'patients')} />
            </div>
          </section>
        )}

        {activeSection === 'patients' && (
          <section className="doctor-section doctor-patients-layout">
            <PatientsPanel
              patients={filteredPatients}
              selectedPatient={selectedPatient}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              onSelect={(patient) => selectPatient(patient, 'patients')}
            />
            <PatientDetailPanel
              patient={selectedPatient}
              consultation={consultation}
              saving={saving}
              onSubmit={submitConsultation}
              setConsultation={setConsultation}
              addTestField={addTestField}
              updateTest={updateTest}
            />
          </section>
        )}

        {activeSection === 'followups' && (
          <FollowUpsSection
            alerts={missedAlerts}
            patients={patients}
            onOpen={(patient) => selectPatient(patient, 'patients')}
          />
        )}

        {activeSection === 'insights' && (
          <InsightsSection
            patients={patients}
            selectedPatient={selectedPatient}
            onSelect={(patient) => selectPatient(patient, 'insights')}
            summary={selectedSummary}
            actions={selectedActions}
            progression={selectedProgression}
            duplicateTests={duplicateTests}
          />
        )}

        {activeSection === 'tests' && (
          <TestsSection
            duplicateTests={allDuplicateTests}
            patients={patients}
            onOpen={(patient) => selectPatient(patient, 'patients')}
          />
        )}

        {activeSection === 'reports' && (
          <ReportsSection patients={patients} selectedPatient={selectedPatient} onSelect={(patient) => selectPatient(patient, 'reports')} />
        )}

        {activeSection === 'profile' && (
          <ProfileSection profile={profile} user={user} stats={stats} patients={patients} />
        )}
      </div>
    </main>
  );
};

const SummaryCards = ({ stats }) => {
  const cards = [
    { label: 'Total Patients', value: stats.total, icon: Users, tone: 'neutral' },
    { label: 'High Risk Patients', value: stats.highRisk, icon: AlertTriangle, tone: 'high' },
    { label: 'Low Risk Patients', value: stats.lowRisk, icon: Activity, tone: 'low' },
    { label: 'Pending Follow-ups', value: stats.pendingFollowUps, icon: CalendarClock, tone: 'medium' }
  ];

  return (
    <div className="doctor-summary-grid">
      {cards.map((card, index) => (
        <motion.div key={card.label} className={`doctor-card summary-card ${card.tone}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} whileHover={{ y: -4 }}>
          <card.icon size={24} />
          <div>
            <strong>{card.value}</strong>
            <p>{card.label}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

const MissedAlerts = ({ alerts, onOpen }) => (
  <div className="doctor-card">
    <div className="section-title-row">
      <h2>Missed Patient Alerts</h2>
      <AlertTriangle size={18} />
    </div>
    <div className="doctor-list-stack">
      {alerts.length === 0 ? (
        <p className="empty-copy">No missed review alerts right now.</p>
      ) : alerts.slice(0, 6).map((alert) => (
        <button key={alert.patient._id} className="alert-list-item" onClick={() => onOpen(alert.patient)}>
          <span>{alert.message}</span>
          <em>{alert.patient.riskLevel}</em>
        </button>
      ))}
    </div>
  </div>
);

const PatientSnapshot = ({ patients, onOpen }) => (
  <div className="doctor-card">
    <div className="section-title-row">
      <h2>Priority Patients</h2>
      <Users size={18} />
    </div>
    <div className="doctor-list-stack">
      {patients.slice(0, 6).map((patient) => (
        <button key={patient._id} className="patient-mini-row" onClick={() => onOpen(patient)}>
          <span className="avatar">{getPatientName(patient).charAt(0)}</span>
          <span>
            <strong>{getPatientName(patient)}</strong>
            <small>Updated {getTimeAgo(patient.updatedAt)}</small>
          </span>
          <em className={riskClass(patient.riskLevel)}>{patient.riskLevel}</em>
        </button>
      ))}
    </div>
  </div>
);

const PatientsPanel = ({ patients, selectedPatient, searchTerm, setSearchTerm, onSelect }) => (
  <div className="doctor-card patient-list-panel">
    <div className="section-title-row">
      <h2>Patients</h2>
      <span>{patients.length}</span>
    </div>
    <div className="doctor-search">
      <Search size={16} />
      <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search patient or ID" />
    </div>
    <div className="doctor-patient-list">
      {patients.length === 0 ? <p className="empty-copy">No patients found.</p> : patients.map((patient) => (
        <button key={patient._id} className={`doctor-patient-row ${selectedPatient?._id === patient._id ? 'selected' : ''}`} onClick={() => onSelect(patient)}>
          <span className="avatar">{getPatientName(patient).charAt(0)}</span>
          <span className="patient-row-main">
            <strong>{getPatientName(patient)}</strong>
            <small>ID: {patient._id.slice(-6)} · Last updated {getTimeAgo(patient.updatedAt)}</small>
          </span>
          <em className={riskClass(patient.riskLevel)}>{patient.riskLevel}</em>
        </button>
      ))}
    </div>
  </div>
);

const PatientDetailPanel = ({ patient, consultation, saving, onSubmit, setConsultation, addTestField, updateTest }) => {
  if (!patient) {
    return (
      <div className="doctor-card empty-detail">
        <Stethoscope size={42} />
        <h2>Select a patient</h2>
        <p>Open a patient to view health twin, timeline, insights, and consultation entry.</p>
      </div>
    );
  }

  const latest = getLatestConsultation(patient);

  return (
    <div className="patient-detail-stack">
      <div className="doctor-card patient-detail-header">
        <span className="avatar large">{getPatientName(patient).charAt(0)}</span>
        <div>
          <h2>{getPatientName(patient)}</h2>
          <p>{patient.age || 'N/A'} years · {patient.gender || 'Gender not set'} · {patient.bloodGroup || 'Blood group not set'}</p>
        </div>
        <em className={riskClass(patient.riskLevel)}>{patient.riskLevel}</em>
      </div>

      <div className="detail-grid">
        <div className="doctor-card health-twin-simple">
          <h3>Digital Health Twin</h3>
          <strong>{patient.healthScore || 0}</strong>
          <p>Health score · updated {getTimeAgo(patient.updatedAt)}</p>
        </div>
        <div className="doctor-card">
          <h3>AI Insights</h3>
          {(patient.lastAIAnalysis?.explanation || latest?.explanation || ['No AI insights yet.']).map((item, index) => (
            <p key={index} className="insight-line">{item}</p>
          ))}
        </div>
      </div>

      <TimelineSimple consultations={patient.consultations || []} />
      <ConsultationComposer consultation={consultation} saving={saving} onSubmit={onSubmit} setConsultation={setConsultation} addTestField={addTestField} updateTest={updateTest} />
    </div>
  );
};

const TimelineSimple = ({ consultations }) => (
  <div className="doctor-card">
    <h3>Medical Timeline</h3>
    <div className="doctor-timeline">
      {[...(consultations || [])].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).map((item, index) => (
        <div key={`${item.createdAt}-${index}`} className="timeline-simple-row">
          <span />
          <div>
            <strong>{item.symptoms?.join(', ') || 'Consultation'}</strong>
            <p>{item.notes || 'No notes'} · {getTimeAgo(item.createdAt)}</p>
            {item.tests?.length > 0 && <small>Tests: {item.tests.map((test) => test.testName || test.name).join(', ')}</small>}
          </div>
        </div>
      ))}
      {consultations.length === 0 && <p className="empty-copy">No consultations recorded.</p>}
    </div>
  </div>
);

const ConsultationComposer = ({ consultation, saving, onSubmit, setConsultation, addTestField, updateTest }) => (
  <form className="doctor-card consultation-composer" onSubmit={onSubmit}>
    <h3>Add Consultation</h3>
    <label>
      Symptoms
      <input value={consultation.symptoms} onChange={(event) => setConsultation({ ...consultation, symptoms: event.target.value })} placeholder="fever, cough, fatigue" required />
    </label>
    <label>
      Notes
      <textarea value={consultation.notes} onChange={(event) => setConsultation({ ...consultation, notes: event.target.value })} placeholder="Clinical observations" />
    </label>
    <div className="test-composer-head">
      <span>Tests</span>
      <button type="button" onClick={addTestField}>Add test</button>
    </div>
    {consultation.tests.map((test, index) => (
      <div key={index} className="test-composer-row">
        <input value={test.testName} onChange={(event) => updateTest(index, 'testName', event.target.value)} placeholder="Test name" />
        <input value={test.result} onChange={(event) => updateTest(index, 'result', event.target.value)} placeholder="Result" />
      </div>
    ))}
    <button className="primary-action" disabled={saving}>{saving ? 'Saving...' : 'Save Consultation'}</button>
  </form>
);

const InsightsSection = ({ patients, selectedPatient, onSelect, summary, actions, progression, duplicateTests }) => (
  <section className="doctor-section insights-layout">
    <PatientsPanel patients={patients} selectedPatient={selectedPatient} searchTerm="" setSearchTerm={() => {}} onSelect={onSelect} />
    <div className="patient-detail-stack">
      <div className="doctor-card">
        <h2>Smart Case Summary</h2>
        <p>{summary || 'Select a patient to view AI support.'}</p>
      </div>
      <div className="doctor-card">
        <h2>Next Action Suggestions</h2>
        <div className="action-list">
          {actions.map((action, index) => (
            <div key={`${action.type}-${index}`} className={`action-row ${action.tone}`}>
              <strong>{action.type}</strong>
              <span>{action.text}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="doctor-card progression-card">
        <h2>Patient Progression</h2>
        <strong className={progression.tone}>{progression.label}</strong>
        <p>{progression.delta ? `${progression.delta > 0 ? '+' : ''}${progression.delta} health score points since previous visit` : 'No major change detected.'}</p>
      </div>
      <div className="doctor-card">
        <h2>Duplicate Test Intelligence</h2>
        {duplicateTests.length === 0 ? <p className="empty-copy">No duplicate tests detected.</p> : duplicateTests.map((test, index) => (
          <p key={`${test.testName}-${index}`} className="insight-line">{test.testName} was already done {test.daysAgo} days ago</p>
        ))}
      </div>
    </div>
  </section>
);

const ReportsSection = ({ patients, selectedPatient, onSelect }) => (
  <section className="doctor-section reports-layout">
    <PatientsPanel patients={patients} selectedPatient={selectedPatient} searchTerm="" setSearchTerm={() => {}} onSelect={onSelect} />
    <div className="doctor-card report-card">
      {!selectedPatient ? (
        <p className="empty-copy">Select a patient to generate summary view.</p>
      ) : (
        <>
          <h2>Patient Summary Report</h2>
          <div className="report-grid">
            <p><strong>Name</strong><span>{getPatientName(selectedPatient)}</span></p>
            <p><strong>Risk</strong><span className={riskClass(selectedPatient.riskLevel)}>{selectedPatient.riskLevel}</span></p>
            <p><strong>Health Score</strong><span>{selectedPatient.healthScore}</span></p>
            <p><strong>History</strong><span>{selectedPatient.medicalHistory?.join(', ') || 'No history recorded'}</span></p>
          </div>
          <h3>AI Insights</h3>
          {(selectedPatient.lastAIAnalysis?.explanation || ['No AI insights yet.']).map((item, index) => <p key={index} className="insight-line">{item}</p>)}
          <h3>Recent Timeline</h3>
          <TimelineSimple consultations={(selectedPatient.consultations || []).slice(-5)} />
        </>
      )}
    </div>
  </section>
);

const FollowUpsSection = ({ alerts, patients, onOpen }) => {
  const followUpRows = patients.map((patient) => {
    const latest = getLatestConsultation(patient);
    const risk = patient.riskLevel || 'LOW';
    const daysSinceReview = latest ? Math.floor((Date.now() - new Date(latest.createdAt).getTime()) / (1000 * 60 * 60 * 24)) : null;
    const dueIn = risk === 'HIGH' ? 2 : risk === 'MEDIUM' ? 7 : 21;
    const overdue = daysSinceReview === null || daysSinceReview >= dueIn;

    return {
      patient,
      latest,
      daysSinceReview,
      dueIn,
      overdue,
      message: overdue
        ? 'Follow-up needed now'
        : `Follow-up in ${Math.max(0, dueIn - daysSinceReview)} days`
    };
  }).sort((a, b) => Number(b.overdue) - Number(a.overdue));

  return (
    <section className="doctor-section followups-layout">
      <div className="doctor-card">
        <div className="section-title-row">
          <h2>Follow-up Queue</h2>
          <CalendarClock size={18} />
        </div>
        <div className="doctor-list-stack">
          {followUpRows.map((row) => (
            <button key={row.patient._id} className={`followup-row ${row.overdue ? 'overdue' : ''}`} onClick={() => onOpen(row.patient)}>
              <span>
                <strong>{getPatientName(row.patient)}</strong>
                <small>{row.latest ? `Last reviewed ${getTimeAgo(row.latest.createdAt)}` : 'No consultation history'}</small>
              </span>
              <em className={riskClass(row.patient.riskLevel)}>{row.message}</em>
            </button>
          ))}
        </div>
      </div>
      <div className="doctor-card">
        <div className="section-title-row">
          <h2>Missed Review Alerts</h2>
          <AlertTriangle size={18} />
        </div>
        <div className="doctor-list-stack">
          {alerts.length === 0 ? <p className="empty-copy">No missed reviews right now.</p> : alerts.map((alert) => (
            <button key={alert.patient._id} className="alert-list-item" onClick={() => onOpen(alert.patient)}>
              <span>{alert.message}</span>
              <em>{alert.patient.riskLevel}</em>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

const TestsSection = ({ duplicateTests, patients, onOpen }) => {
  const patientsWithTests = patients.filter((patient) =>
    patient.consultations?.some((consultation) => consultation.tests?.length)
  );

  return (
    <section className="doctor-section tests-layout">
      <div className="doctor-card">
        <div className="section-title-row">
          <h2>Duplicate Test Intelligence</h2>
          <TestTube size={18} />
        </div>
        <div className="doctor-list-stack">
          {duplicateTests.length === 0 ? <p className="empty-copy">No duplicate tests detected across assigned patients.</p> : duplicateTests.map((test, index) => (
            <button key={`${test.patient._id}-${test.testName}-${index}`} className="test-alert-row" onClick={() => onOpen(test.patient)}>
              <span>
                <strong>{test.testName}</strong>
                <small>{getPatientName(test.patient)}</small>
              </span>
              <em>Done {test.daysAgo} days ago</em>
            </button>
          ))}
        </div>
      </div>
      <div className="doctor-card">
        <div className="section-title-row">
          <h2>Recent Test Activity</h2>
          <CheckCircle size={18} />
        </div>
        <div className="doctor-list-stack">
          {patientsWithTests.length === 0 ? <p className="empty-copy">No test activity recorded yet.</p> : patientsWithTests.slice(0, 8).map((patient) => {
            const latest = getLatestConsultation(patient);
            const latestTests = latest?.tests || [];
            return (
              <button key={patient._id} className="patient-mini-row" onClick={() => onOpen(patient)}>
                <span className="avatar">{getPatientName(patient).charAt(0)}</span>
                <span>
                  <strong>{getPatientName(patient)}</strong>
                  <small>{latestTests.map((test) => test.testName || test.name).join(', ')}</small>
                </span>
                <em className={riskClass(patient.riskLevel)}>{patient.riskLevel}</em>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

const ProfileSection = ({ profile, user, stats, patients }) => (
  <section className="doctor-section profile-layout">
    <div className="doctor-card profile-main-card">
      <UserCircle size={42} />
      <h2>{profile?.doctor?.name || user?.name || 'Doctor'}</h2>
      <p>{profile?.doctor?.email || user?.email || 'Email not available'}</p>
      <span>Role: {profile?.doctor?.role || 'doctor'}</span>
    </div>
    <div className="doctor-summary-grid">
      <div className="doctor-card summary-card neutral"><strong>{profile?.stats?.totalPatientsHandled || 0}</strong><p>Total patients handled</p></div>
      <div className="doctor-card summary-card high"><strong>{profile?.stats?.highRiskCasesHandled || 0}</strong><p>High-risk cases handled</p></div>
      <div className="doctor-card summary-card medium"><strong>{stats?.pendingFollowUps || 0}</strong><p>Pending follow-ups</p></div>
      <div className="doctor-card summary-card low"><strong>{stats?.lowRisk || 0}</strong><p>Stable patients</p></div>
    </div>
    <div className="doctor-card profile-risk-card">
      <h2>Assigned Risk Mix</h2>
      <div className="risk-mix-grid">
        <span><strong className="risk-high">{stats?.highRisk || 0}</strong>High</span>
        <span><strong className="risk-medium">{stats?.mediumRisk || 0}</strong>Medium</span>
        <span><strong className="risk-low">{stats?.lowRisk || 0}</strong>Low</span>
      </div>
      <p className="empty-copy">Current assigned panel: {patients.length} patients.</p>
    </div>
    <div className="doctor-card">
      <h2>Recent Activity</h2>
      <div className="doctor-list-stack">
        {profile?.recentActivity?.length ? profile.recentActivity.map((activity) => (
          <div key={activity._id} className="activity-row">
            <strong>{activity.patientId ? getPatientName(activity.patientId) : 'Patient'}</strong>
            <span>{activity.symptoms?.join(', ') || 'Consultation'} · {getTimeAgo(activity.createdAt)}</span>
          </div>
        )) : <p className="empty-copy">No recent consultations recorded.</p>}
      </div>
    </div>
  </section>
);

export default DoctorDashboard;
