import React from 'react';
import { motion } from 'framer-motion';

const TrendIndicator = ({ trend, compact = false }) => {
  const value = trend || { status: 'Stable', direction: 'flat', arrow: '→', delta: 0 };

  return (
    <motion.div
      className={`trend-pill ${value.direction}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2, scale: 1.05 }}
      whileTap={{ scale: 0.96 }}
    >
      <span>{value.arrow}</span>
      <strong>{value.status}</strong>
      {!compact && Number(value.delta) !== 0 && (
        <em>{value.delta > 0 ? '+' : ''}{value.delta} pts</em>
      )}
    </motion.div>
  );
};

export default TrendIndicator;
