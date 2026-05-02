import React from 'react';
import { motion } from 'framer-motion';
import { Brain, Sparkles, Shield, AlertCircle } from 'lucide-react';

const AIInsights = ({ patient }) => {
  const latestConsultation = patient?.consultations?.[patient.consultations.length - 1];
  const insights = latestConsultation?.explanation || [
    'No AI analysis available yet',
    'Add a consultation to get AI insights'
  ];

  const getRiskLevel = patient?.riskLevel || 'LOW';
  const getRiskColor = () => {
    switch(getRiskLevel) {
      case 'HIGH': return { bg: '#ef444420', border: '#ef4444', text: '#ef4444', icon: <AlertCircle size={20} /> };
      case 'MEDIUM': return { bg: '#eab30820', border: '#eab308', text: '#eab308', icon: <Shield size={20} /> };
      default: return { bg: '#10b98120', border: '#10b981', text: '#10b981', icon: <Sparkles size={20} /> };
    }
  };

  const riskStyle = getRiskColor();

  return (
    <motion.div 
      className="ai-insights-card"
      initial={{ opacity: 1, y: 0 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0 }}
    >
      <div className="card-header">
        <Brain size={22} />
        <h3>AI Clinical Insights</h3>
        <span className="ai-badge">Powered by MediSync AI</span>
      </div>

      <div className="risk-summary" style={{ background: riskStyle.bg, borderColor: riskStyle.border }}>
        <div className="risk-icon">{riskStyle.icon}</div>
        <div>
          <div className="risk-label">Risk Assessment</div>
          <div className="risk-value" style={{ color: riskStyle.text }}>{getRiskLevel} Risk Level</div>
        </div>
      </div>

      <div className="insights-list">
        {insights.map((insight, idx) => (
          <motion.div
            key={idx}
            className="insight-point"
            initial={{ opacity: 1, x: 0 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="insight-marker"></div>
            <span>{insight}</span>
          </motion.div>
        ))}
      </div>

      <div className="ai-footer">
        <Sparkles size={12} />
        <span>AI predictions are for clinical decision support only</span>
      </div>

      <style>{`
        .ai-insights-card {
          background: rgba(255,255,255,0.05);
          border-radius: 1rem;
          padding: 1.5rem;
        }

        .ai-badge {
          font-size: 0.6rem;
          background: rgba(99,102,241,0.2);
          padding: 0.2rem 0.5rem;
          border-radius: 20px;
          margin-left: auto;
          color: #a5b4fc;
        }

        .risk-summary {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          border-radius: 0.75rem;
          border: 1px solid;
          margin-bottom: 1.5rem;
        }

        .risk-label {
          font-size: 0.7rem;
          color: #64748b;
        }

        .risk-value {
          font-size: 1rem;
          font-weight: bold;
        }

        .insights-list {
          display: flex;
          flex-direction: column;
          gap: 0.8rem;
          margin-bottom: 1rem;
        }

        .insight-point {
          display: flex;
          align-items: flex-start;
          gap: 0.8rem;
          font-size: 0.85rem;
          line-height: 1.4;
        }

        .insight-marker {
          width: 8px;
          height: 8px;
          background: #6366f1;
          border-radius: 50%;
          margin-top: 6px;
        }

        .ai-footer {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding-top: 1rem;
          border-top: 1px solid rgba(255,255,255,0.1);
          font-size: 0.65rem;
          color: #64748b;
        }
      `}</style>
    </motion.div>
  );
};

export default AIInsights;