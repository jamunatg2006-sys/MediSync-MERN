import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Brain, Calendar, FileText, Heart, Shield } from 'lucide-react';
import TrendIndicator from './TrendIndicator';
import { getTimeAgo } from '../../utils/timeIntelligence';

const riskClass = {
  HIGH: 'risk-high',
  MEDIUM: 'risk-medium',
  LOW: 'risk-low'
};

const ringColor = {
  HIGH: '#fb7185',
  MEDIUM: '#fbbf24',
  LOW: '#34d399'
};

const HealthOverview = ({ patient, trend }) => {
  const risk = patient?.riskLevel || 'LOW';
  const score = Number(patient?.healthScore ?? 0);
  const consultations = patient?.consultations || [];
  const totalTests = consultations.reduce((sum, item) => sum + (item.tests?.length || 0), 0);

  const stats = [
    { label: 'Health Score', value: `${score}%`, icon: Heart, tone: 'rose' },
    { label: 'Consultations', value: consultations.length, icon: Calendar, tone: 'cyan' },
    { label: 'Medical Records', value: totalTests, icon: FileText, tone: 'emerald' },
    { label: 'Risk Level', value: risk, icon: Activity, tone: risk === 'HIGH' ? 'rose' : risk === 'MEDIUM' ? 'amber' : 'emerald' }
  ];

  return (
    <section className="health-overview-grid">
      <motion.div
        className="patient-glass-card health-twin-card"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -8, scale: 1.01 }}
        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
      >
        <div className="patient-card-header split">
          <div className="patient-card-title">
            <div className="patient-icon-box cyan">
              <Brain size={22} />
            </div>
            <div>
              <h2>Digital Health Twin</h2>
              <p>Last updated {getTimeAgo(patient?.updatedAt)}</p>
            </div>
          </div>
          <TrendIndicator trend={trend} />
        </div>

        <div className="health-twin-body">
          <motion.div className="score-ring" whileHover={{ scale: 1.04, rotate: 1 }}>
            <svg viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="10" />
              <motion.circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke={ringColor[risk] || ringColor.LOW}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray="327"
                initial={{ strokeDashoffset: 327 }}
                animate={{ strokeDashoffset: 327 - (Math.max(0, Math.min(score, 100)) / 100) * 327 }}
                transition={{ duration: 1, ease: 'easeOut' }}
              />
            </svg>
            <div className="score-ring-text">
              <strong>{score}</strong>
              <span>Health score</span>
            </div>
          </motion.div>

          <div className="health-meta">
            <motion.div className={`risk-pill ${riskClass[risk] || riskClass.LOW}`} whileHover={{ scale: 1.04 }}>
              <Shield size={18} />
              {risk} RISK
            </motion.div>
            <div className="health-metric-grid">
              {[
                ['Age', patient?.age || 'N/A'],
                ['Blood', patient?.bloodGroup || 'N/A'],
                ['Gender', patient?.gender || 'N/A']
              ].map(([label, value]) => (
                <motion.div key={label} className="health-metric" whileHover={{ y: -3 }}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      <div className="patient-stats-grid">
        {stats.map((item, index) => (
          <motion.div
            key={item.label}
            className="patient-glass-card patient-stat-card"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04 }}
            whileHover={{ y: -7, scale: 1.025 }}
            whileTap={{ scale: 0.98 }}
          >
            <motion.div className={`stat-icon ${item.tone}`} whileHover={{ rotate: [0, -8, 8, 0], scale: 1.12 }} transition={{ duration: 0.35 }}>
              <item.icon size={24} />
            </motion.div>
            <p>{item.label}</p>
            <strong className={item.tone}>{item.value}</strong>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default HealthOverview;
