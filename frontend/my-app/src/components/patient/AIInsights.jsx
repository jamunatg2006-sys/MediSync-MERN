import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Sparkles } from 'lucide-react';
import { getTimeAgo } from '../../utils/timeIntelligence';

const AIInsights = ({ analysis, riskLevel }) => {
  const explanations = analysis?.explanation?.length
    ? analysis.explanation
    : ['No AI analysis is available yet. Add a consultation to generate clinical insights.'];
  const risk = analysis?.riskLevel || riskLevel || 'LOW';

  return (
    <motion.section
      className="patient-glass-card ai-card"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.08, type: 'spring', stiffness: 260, damping: 24 }}
      whileHover={{ y: -7, scale: 1.01 }}
    >
      <div className="patient-card-header split">
        <div className="patient-card-title">
          <div className="patient-icon-box fuchsia">
            <Sparkles size={22} />
          </div>
          <div>
            <h2>AI Clinical Insights</h2>
            <p>Analyzed {getTimeAgo(analysis?.analyzedAt)}</p>
          </div>
        </div>
        <div className={`risk-mini risk-${risk.toLowerCase()}`}>{risk} risk</div>
      </div>

      <div className="risk-assessment-row">
        <ShieldCheck size={26} />
        <div>
          <p>Risk prediction</p>
          <strong className={`risk-text risk-${risk.toLowerCase()}`}>{risk} clinical risk profile</strong>
        </div>
      </div>

      <div className="insights-list">
        {explanations.map((item, index) => (
          <motion.div
            key={`${item}-${index}`}
            className="insight-row"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.18 + index * 0.14 }}
            whileHover={{ x: 6, backgroundColor: 'rgba(99, 102, 241, 0.1)' }}
          >
            {item}
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
};

export default AIInsights;
