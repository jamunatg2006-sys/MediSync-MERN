import React from 'react';
import { motion } from 'framer-motion';
import { ClipboardPlus } from 'lucide-react';

const SummaryCard = ({ summary }) => (
  <motion.section
    className="patient-glass-card summary-card"
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ y: -7, scale: 1.01 }}
  >
    <div className="patient-card-header">
      <div className="patient-icon-box cyan">
        <ClipboardPlus size={22} />
      </div>
      <div>
        <h2>Pre-Diagnosis Summary</h2>
        <p>Doctor-ready clinical context</p>
      </div>
    </div>
    <p className="summary-text">{summary}</p>
  </motion.section>
);

export default SummaryCard;
