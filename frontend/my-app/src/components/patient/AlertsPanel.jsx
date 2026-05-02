import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Bell, Info } from 'lucide-react';

const icon = {
  critical: AlertTriangle,
  warning: AlertTriangle,
  info: Info
};

const AlertsPanel = ({ alerts }) => {
  return (
    <motion.section
      className="patient-glass-card alerts-card"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -7, scale: 1.01 }}
    >
      <div className="patient-card-header">
        <div className="patient-icon-box amber">
          <Bell size={21} />
        </div>
        <div>
          <h2>Proactive Health Alerts</h2>
          <p>Pattern detection from your recent records</p>
        </div>
      </div>

      <div className="alerts-list">
        {alerts.length === 0 ? (
          <motion.div className="alert-row stable" whileHover={{ x: 5 }}>
            No urgent proactive alerts detected from current health records.
          </motion.div>
        ) : (
          alerts.map((alert, index) => {
            const Icon = icon[alert.type] || Info;
            return (
              <motion.div
                key={`${alert.title}-${index}`}
                className={`alert-row ${alert.type}`}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: [1, 1.015, 1] }}
                transition={{ delay: index * 0.08, scale: { repeat: Infinity, duration: 2.8 } }}
                whileHover={{ x: 7, scale: 1.025 }}
              >
                <Icon size={18} />
                <div>
                  <strong>{alert.title}</strong>
                  <p>{alert.message}</p>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </motion.section>
  );
};

export default AlertsPanel;
