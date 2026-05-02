import React from 'react';
import { motion } from 'framer-motion';
import { CalendarClock } from 'lucide-react';

const FollowUpPanel = ({ followUp }) => (
  <motion.section
    className={`patient-glass-card follow-up-card ${followUp?.urgency || 'stable'}`}
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.05 }}
    whileHover={{ y: -7, scale: 1.01 }}
  >
    <div className="follow-up-content">
      <div className="follow-up-icon">
        <CalendarClock size={22} />
      </div>
      <div>
        <h2>{followUp?.title}</h2>
        <p>{followUp?.message}</p>
      </div>
    </div>
  </motion.section>
);

export default FollowUpPanel;
