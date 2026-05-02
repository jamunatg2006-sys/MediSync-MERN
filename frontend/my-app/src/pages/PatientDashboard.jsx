import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { AnimatePresence, motion } from 'framer-motion';
import { Activity, AlertTriangle, Brain, Heart, Plus, Stethoscope, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import HealthOverview from '../components/patient/HealthOverview';
import AIInsights from '../components/patient/AIInsights';
import Timeline from '../components/patient/Timeline';
import AlertsPanel from '../components/patient/AlertsPanel';
import SummaryCard from '../components/patient/SummaryCard';
import FollowUpPanel from '../components/patient/FollowUpPanel';
import {
  buildAlerts,
  buildDoctorSummary,
  buildFollowUp,
  getHealthTrend,
  sortConsultations
} from '../utils/patientIntelligence';
import { getTimeAgo } from '../utils/timeIntelligence';
import '../styles/PatientDashboard.css';

const API_URL = 'http://localhost:5000/api';

const emptyConsultation = {
  symptoms: '',
  notes: '',
  tests: [{ testName: '', result: '' }]
};

const floatingIcons = [
  Heart, Activity, Stethoscope, Brain, Heart, Activity, Brain, Stethoscope,
  Heart, Activity, Stethoscope, Brain, Heart, Brain, Activity, Stethoscope
];

const particles = Array.from({ length: 52 }, (_, index) => ({
  id: index,
  left: `${(index * 37) % 100}%`,
  top: `${(index * 23) % 100}%`,
  delay: `${(index % 16) * 0.75}s`,
  duration: `${12 + (index % 9)}s`,
  size: `${2 + (index % 4)}px`,
  color: index % 3 === 0 ? 'rgba(99,102,241,0.42)' : index % 3 === 1 ? 'rgba(16,185,129,0.32)' : 'rgba(236,72,153,0.32)'
}));

const PatientDashboard = () => {
  const { user, token } = useAuth();
  const [patient, setPatient] = useState(null);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [showConsultationForm, setShowConsultationForm] = useState(false);
  const [consultationForm, setConsultationForm] = useState(emptyConsultation);
  const [duplicateAlert, setDuplicateAlert] = useState(null);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common.Authorization = `Bearer ${token}`;
    }
  }, [token]);

  const fetchPatientData = async ({ quiet = false } = {}) => {
    if (!token) return;

    try {
      if (!quiet) setLoading(true);
      setError('');
      const [profileResponse, analysisResponse] = await Promise.all([
        axios.get(`${API_URL}/patient/me`),
        axios.get(`${API_URL}/patient/ai-analysis`)
      ]);

      if (profileResponse.data.success) setPatient(profileResponse.data.data);
      if (analysisResponse.data.success) setAiAnalysis(analysisResponse.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load patient intelligence.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatientData();
    const refreshTimer = setInterval(() => fetchPatientData({ quiet: true }), 30000);
    return () => clearInterval(refreshTimer);
  }, [token]);

  const intelligence = useMemo(() => {
    if (!patient) {
      return {
        trend: getHealthTrend([]),
        alerts: [],
        summary: '',
        followUp: buildFollowUp(null),
        consultations: []
      };
    }

    return {
      trend: getHealthTrend(patient.consultations),
      alerts: buildAlerts(patient),
      summary: buildDoctorSummary(patient),
      followUp: buildFollowUp(patient),
      consultations: sortConsultations(patient.consultations)
    };
  }, [patient]);

  const checkDuplicateTest = async (testName) => {
    const cleanName = testName.trim();
    if (cleanName.length < 2) return;

    try {
      const response = await axios.post(`${API_URL}/patient/check-duplicate-test`, { testName: cleanName });
      setDuplicateAlert(response.data.isDuplicate ? response.data : null);
    } catch (err) {
      setDuplicateAlert(null);
    }
  };

  const handleAddConsultation = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      const symptoms = consultationForm.symptoms.split(',').map((symptom) => symptom.trim()).filter(Boolean);
      const tests = consultationForm.tests
        .map((test) => ({ testName: test.testName.trim(), result: test.result.trim() }))
        .filter((test) => test.testName);

      await axios.post(`${API_URL}/patient/consultation`, {
        symptoms,
        notes: consultationForm.notes.trim(),
        tests
      });

      await fetchPatientData({ quiet: true });
      setShowConsultationForm(false);
      setConsultationForm(emptyConsultation);
      setDuplicateAlert(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add consultation.');
    } finally {
      setSaving(false);
    }
  };

  const updateTest = (index, field, value) => {
    const nextTests = consultationForm.tests.map((test, testIndex) =>
      testIndex === index ? { ...test, [field]: value } : test
    );

    setConsultationForm({ ...consultationForm, tests: nextTests });
    if (field === 'testName') checkDuplicateTest(value);
  };

  const addTestField = () => {
    setConsultationForm({
      ...consultationForm,
      tests: [...consultationForm.tests, { testName: '', result: '' }]
    });
  };

  if (loading) {
    return (
      <main className="patient-loading">
        <div>
          <span className="patient-loader" />
          <p>Loading your health intelligence...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="patient-dashboard-shell">
      <div className="patient-medical-bg">
        {floatingIcons.map((Icon, index) => (
          <Icon
            key={index}
            className="patient-floating-icon"
            size={16 + (index % 3) * 4}
            style={{
              left: `${(index * 29) % 100}%`,
              top: `${(index * 17) % 100}%`,
              animationDelay: `${index * 0.8}s`,
              animationDuration: `${16 + (index % 8)}s`
            }}
          />
        ))}
        <div className="patient-pulse-circle" style={{ top: '14%', left: '8%' }} />
        <div className="patient-pulse-circle" style={{ top: '74%', left: '86%', animationDelay: '0.8s' }} />
        <div className="patient-pulse-circle" style={{ top: '42%', left: '46%', animationDelay: '1.4s' }} />
        <div className="patient-radar" />
        <div className="patient-scan-line" />
        {particles.map((particle) => (
          <span
            key={particle.id}
            className="patient-particle"
            style={{
              left: particle.left,
              top: particle.top,
              width: particle.size,
              height: particle.size,
              background: particle.color,
              animationDelay: particle.delay,
              animationDuration: particle.duration
            }}
          />
        ))}
        <div className="patient-orb patient-orb-blue" />
        <div className="patient-orb patient-orb-purple" />
        <div className="patient-orb patient-orb-teal" />
      </div>

      <div className="patient-dashboard-container">
        <motion.header
          className="patient-dashboard-header"
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div>
            <motion.p
              className="patient-active-badge"
              animate={{ boxShadow: ['0 0 0 rgba(99,102,241,0)', '0 0 28px rgba(99,102,241,0.24)', '0 0 0 rgba(99,102,241,0)'] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              MediSync AI Active
            </motion.p>
            <h1 className="patient-gradient-title">Welcome back, {patient?.name || user?.name || 'Patient'}</h1>
            <p className="patient-dashboard-subtitle">
              Intelligent Patient History System monitoring your health progression, risks, and doctor-ready clinical context.
            </p>
          </div>
          <motion.button
            className="patient-glow-button patient-new-btn"
            onClick={() => setShowConsultationForm(true)}
            whileHover={{ scale: 1.04, y: -4 }}
            whileTap={{ scale: 0.96 }}
          >
            <Plus size={18} />
            New Consultation
          </motion.button>
        </motion.header>

        {error && (
          <motion.div className="patient-error" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
            {error}
          </motion.div>
        )}

        <div className="patient-dashboard-stack">
          <HealthOverview patient={patient} trend={intelligence.trend} />

          <div className="patient-two-column">
            <SummaryCard summary={intelligence.summary} />
            <FollowUpPanel followUp={intelligence.followUp} />
          </div>

          <div className="patient-main-grid">
            <div className="patient-side-stack">
              <AlertsPanel alerts={intelligence.alerts} />
              <AIInsights analysis={aiAnalysis || patient?.lastAIAnalysis} riskLevel={patient?.riskLevel} />
              <motion.section
                className="patient-glass-card profile-card"
                whileHover={{ y: -6, scale: 1.01 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              >
                <h2>Profile System</h2>
                <div className="profile-grid">
                  <motion.div className="profile-item" whileHover={{ x: 5 }}>
                    <p>Medical history</p>
                    <span>{patient?.medicalHistory?.length ? patient.medicalHistory.join(', ') : 'No conditions recorded'}</span>
                  </motion.div>
                  <motion.div className="profile-item allergy" whileHover={{ x: 5 }}>
                    <p>Allergies</p>
                    <span>{patient?.allergies?.length ? patient.allergies.join(', ') : 'No allergies recorded'}</span>
                  </motion.div>
                </div>
              </motion.section>
            </div>
            <Timeline consultations={intelligence.consultations} onAddConsultation={() => setShowConsultationForm(true)} />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showConsultationForm && (
          <motion.div
            className="patient-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowConsultationForm(false)}
          >
            <motion.div
              className="patient-modal"
              initial={{ scale: 0.96, y: 24 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 24 }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="patient-modal-header">
                <div>
                  <h2>Add New Consultation</h2>
                  <p>This will refresh your health twin and AI insights.</p>
                </div>
                <motion.button onClick={() => setShowConsultationForm(false)} whileHover={{ rotate: 90, scale: 1.08 }} whileTap={{ scale: 0.9 }}>
                  <X size={20} />
                </motion.button>
              </div>

              <form className="patient-form" onSubmit={handleAddConsultation}>
                <div className="patient-form-group">
                  <label>Symptoms</label>
                  <input
                    value={consultationForm.symptoms}
                    onChange={(event) => setConsultationForm({ ...consultationForm, symptoms: event.target.value })}
                    placeholder="chest pain, fatigue, fever"
                    required
                  />
                  <small>Separate multiple symptoms with commas.</small>
                </div>

                <div className="patient-form-group">
                  <label>Clinical notes</label>
                  <textarea
                    value={consultationForm.notes}
                    onChange={(event) => setConsultationForm({ ...consultationForm, notes: event.target.value })}
                    placeholder="Doctor notes, observations, medication response, or context"
                  />
                </div>

                <div className="patient-form-group">
                  <div className="test-label-row">
                    <label>Tests conducted</label>
                    <motion.button type="button" onClick={addTestField} whileHover={{ y: -2, scale: 1.03 }} whileTap={{ scale: 0.96 }}>
                      <Plus size={14} />
                      Add test
                    </motion.button>
                  </div>
                  <div className="test-input-list">
                    {consultationForm.tests.map((test, index) => (
                      <div key={index} className="test-input-row">
                        <input placeholder="Test name" value={test.testName} onChange={(event) => updateTest(index, 'testName', event.target.value)} />
                        <input placeholder="Result" value={test.result} onChange={(event) => updateTest(index, 'result', event.target.value)} />
                      </div>
                    ))}
                  </div>
                </div>

                {duplicateAlert && (
                  <div className="duplicate-alert-box">
                    <AlertTriangle size={18} />
                    <span>
                      {duplicateAlert.message}
                      {duplicateAlert.lastDoneAt ? ` (${getTimeAgo(duplicateAlert.lastDoneAt)})` : ''}
                    </span>
                  </div>
                )}

                <div className="patient-modal-actions">
                  <motion.button type="button" className="modal-cancel" onClick={() => setShowConsultationForm(false)} whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }}>
                    Cancel
                  </motion.button>
                  <motion.button type="submit" className="modal-submit" disabled={saving} whileHover={{ y: -2, scale: saving ? 1 : 1.03 }} whileTap={{ scale: 0.96 }}>
                    {saving ? 'Analyzing...' : 'Add Consultation'}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};

export default PatientDashboard;
