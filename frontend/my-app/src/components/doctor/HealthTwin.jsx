import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Heart, TrendingUp, TrendingDown } from 'lucide-react';

const HealthTwin = ({ patient }) => {
  const getTimeAgo = (date) => {
    if (!date) return 'Not updated';
    const minutes = Math.floor((new Date() - new Date(date)) / (1000 * 60));
    if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days === 1 ? '' : 's'} ago`;
  };

  const getRiskColor = (riskLevel) => {
    switch(riskLevel) {
      case 'HIGH': return '#ef4444';
      case 'MEDIUM': return '#eab308';
      default: return '#10b981';
    }
  };

  const healthScore = patient.healthScore || 80;
  const riskLevel = patient.riskLevel || 'LOW';
  const riskColor = getRiskColor(riskLevel);

  return (
    <motion.div 
      className="health-twin-card"
      initial={{ opacity: 1, y: 0 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="card-header">
        <Heart size={22} />
        <h3>Digital Health Twin</h3>
      </div>

      <div className="health-score-section">
        <div className="score-circle-container">
          <svg width="120" height="120" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8"/>
            <circle 
              cx="60" cy="60" r="54" fill="none" 
              stroke={riskColor}
              strokeWidth="8"
              strokeDasharray={`${healthScore * 3.4} 340`}
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
            />
            <text x="60" y="67" textAnchor="middle" fill="white" fontSize="24" fontWeight="bold">
              {healthScore}
            </text>
          </svg>
        </div>
        <div className="score-info">
          <div className="risk-badge" style={{ background: `${riskColor}20`, borderColor: riskColor }}>
            <span style={{ color: riskColor }}>{riskLevel} RISK</span>
          </div>
          <p className="last-updated">Last updated: {getTimeAgo(patient.updatedAt)}</p>
        </div>
      </div>

      <div className="health-metrics">
        <div className="metric">
          <span>Total Consultations</span>
          <strong>{patient.consultations?.length || 0}</strong>
        </div>
        <div className="metric">
          <span>Conditions</span>
          <strong>{patient.medicalHistory?.length || 0}</strong>
        </div>
        <div className="metric">
          <span>Tests Done</span>
          <strong>{patient.consultations?.reduce((sum, c) => sum + (c.tests?.length || 0), 0) || 0}</strong>
        </div>
      </div>

      <style>{`
        .health-twin-card {
          background: rgba(255,255,255,0.05);
          border-radius: 1rem;
          padding: 1.5rem;
        }

        .card-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1.5rem;
        }

        .card-header h3 {
          font-size: 1rem;
          font-weight: 600;
        }

        .health-score-section {
          display: flex;
          align-items: center;
          gap: 2rem;
          margin-bottom: 1.5rem;
        }

        .risk-badge {
          display: inline-block;
          padding: 0.3rem 0.8rem;
          border-radius: 20px;
          border: 1px solid;
          font-size: 0.7rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
        }

        .last-updated {
          font-size: 0.7rem;
          color: #64748b;
        }

        .health-metrics {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
          padding-top: 1rem;
          border-top: 1px solid rgba(255,255,255,0.1);
        }

        .metric {
          text-align: center;
        }

        .metric span {
          display: block;
          font-size: 0.7rem;
          color: #64748b;
          margin-bottom: 0.3rem;
        }

        .metric strong {
          font-size: 1rem;
        }
      `}</style>
    </motion.div>
  );
};

export default HealthTwin;