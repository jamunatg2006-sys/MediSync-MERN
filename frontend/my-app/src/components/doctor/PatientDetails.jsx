import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import HealthTwin from './HealthTwin';
import AIInsights from './AIInsights';
import Timeline from './TimeLine';
import ConsultationForm from './ConsultationForm';
import { AlertTriangle, Bell } from 'lucide-react';

const PatientDetails = ({ patient, onConsultationAdded }) => {
  const [duplicateAlerts, setDuplicateAlerts] = useState([]);

  const checkDuplicateTests = (newTest) => {
    if (!patient?.consultations) return [];
    const alerts = [];
    for (const consultation of patient.consultations) {
      for (const test of consultation.tests || []) {
        if (test.testName === newTest && test.date) {
          const daysDiff = Math.floor((new Date() - new Date(test.date)) / (1000 * 60 * 60 * 24));
          if (daysDiff < 30) {
            alerts.push({
              test: newTest,
              daysAgo: daysDiff,
              message: `⚠️ ${newTest} was done ${daysDiff} days ago. Consider if repeat is necessary.`
            });
          }
        }
      }
    }
    return alerts;
  };

  const handleTestAdded = (testName) => {
    const alerts = checkDuplicateTests(testName);
    setDuplicateAlerts(alerts);
    setTimeout(() => setDuplicateAlerts([]), 5000);
  };

  if (!patient) {
    return (
      <div className="no-patient-selected">
        <div className="placeholder-content">
          <div className="placeholder-icon">👨‍⚕️</div>
          <h3>Select a patient to view details</h3>
          <p>Click on any patient from the list to see their health insights</p>
        </div>
      </div>
    );
  }

  return (
    <div className="patient-details">
      {/* Patient Header */}
      <div className="patient-header-detail">
        <div className="patient-avatar-large">
          {patient.userId?.name?.charAt(0) || 'P'}
        </div>
        <div className="patient-info-detail">
          <h2>{patient.userId?.name}</h2>
          <div className="patient-badges">
            <span className="badge">ID: {patient._id.slice(-8)}</span>
            <span className="badge">{patient.age || 30} years</span>
            <span className="badge">{patient.gender || 'Not specified'}</span>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="details-grid">
        {/* Health Twin & AI Insights */}
        <div className="grid-left">
          <HealthTwin patient={patient} />
          <AIInsights patient={patient} />
        </div>

        {/* Timeline */}
        <div className="grid-right">
          <Timeline consultations={patient.consultations || []} />
        </div>
      </div>

      {/* Alerts Panel */}
      <AnimatePresence>
        {duplicateAlerts.length > 0 && (
          <motion.div 
            className="alerts-panel"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div className="alert-header">
              <Bell size={18} />
              <span>Test Alerts</span>
            </div>
            {duplicateAlerts.map((alert, idx) => (
              <div key={idx} className="alert-item">
                <AlertTriangle size={14} />
                <span>{alert.message}</span>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Consultation Form */}
      <ConsultationForm 
        patientId={patient._id}
        onConsultationAdded={() => {
          onConsultationAdded();
          handleTestAdded;
        }}
        onTestAdded={handleTestAdded}
      />

      <style>{`
        .patient-details {
          height: 100%;
          overflow-y: auto;
          padding: 1.5rem;
        }

        .no-patient-selected {
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .placeholder-content {
          text-align: center;
          color: #64748b;
        }

        .placeholder-icon {
          font-size: 4rem;
          margin-bottom: 1rem;
        }

        .patient-header-detail {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          margin-bottom: 2rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }

        .patient-avatar-large {
          width: 70px;
          height: 70px;
          background: linear-gradient(135deg, #6366f1, #a855f7);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.8rem;
          font-weight: bold;
        }

        .patient-info-detail h2 {
          font-size: 1.5rem;
          margin-bottom: 0.5rem;
        }

        .patient-badges {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .badge {
          background: rgba(255,255,255,0.1);
          padding: 0.2rem 0.6rem;
          border-radius: 20px;
          font-size: 0.7rem;
          color: #94a3b8;
        }

        .details-grid {
          display: grid;
          grid-template-columns: 1fr 1.2fr;
          gap: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .grid-left {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .alerts-panel {
          background: rgba(239,68,68,0.1);
          border: 1px solid rgba(239,68,68,0.3);
          border-radius: 1rem;
          padding: 1rem;
          margin-bottom: 1.5rem;
        }

        .alert-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
          color: #ef4444;
          font-weight: 600;
        }

        .alert-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8rem;
          color: #ef4444;
          padding: 0.3rem 0;
        }

        @media (max-width: 1024px) {
          .details-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default PatientDetails;