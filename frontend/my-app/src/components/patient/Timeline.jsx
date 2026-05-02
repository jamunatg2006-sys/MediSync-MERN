import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, FlaskConical, Stethoscope } from 'lucide-react';
import { getTimeAgo } from '../../utils/timeIntelligence';

const Timeline = ({ consultations, onAddConsultation }) => {
  const ordered = [...(consultations || [])].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

  return (
    <motion.section
      className="patient-glass-card timeline-card"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -7, scale: 1.005 }}
    >
      <div className="patient-card-header">
        <div className="patient-icon-box violet">
          <Clock size={22} />
        </div>
        <div>
          <h2>Consultation Timeline</h2>
          <p>Symptoms, notes, tests, and clinical risk over time</p>
        </div>
      </div>

      {ordered.length === 0 ? (
        <div className="timeline-empty">
          <Stethoscope size={42} />
          <p>No consultations recorded yet</p>
          <motion.button onClick={onAddConsultation} whileHover={{ y: -3, scale: 1.04 }} whileTap={{ scale: 0.96 }}>
            Add first consultation
          </motion.button>
        </div>
      ) : (
        <div className="timeline-list">
          {ordered.map((consultation, index) => {
            const risk = consultation.riskLevel || consultation.aiInsights?.riskLevel || 'LOW';
            return (
              <motion.article
                key={consultation._id || `${consultation.createdAt}-${index}`}
                className="timeline-entry"
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ x: 6 }}
              >
                <span className="timeline-dot" />
                <motion.div className="timeline-entry-card" whileHover={{ scale: 1.01 }}>
                  <div className="timeline-entry-top">
                    <div className="timeline-date">
                      <span>
                        <Calendar size={14} />
                        {new Date(consultation.createdAt).toLocaleDateString()}
                      </span>
                      <span>{getTimeAgo(consultation.createdAt)}</span>
                    </div>
                    <span className={`timeline-risk risk-${risk.toLowerCase()}`}>{risk}</span>
                  </div>

                  <div className="timeline-section">
                    <p>Symptoms</p>
                    <div className="timeline-tags">
                      {consultation.symptoms?.map((symptom) => (
                        <span key={symptom}>{symptom}</span>
                      ))}
                    </div>
                  </div>

                  {consultation.notes && (
                    <div className="timeline-section">
                      <p>Notes</p>
                      <div className="timeline-notes">{consultation.notes}</div>
                    </div>
                  )}

                  {consultation.tests?.length > 0 && (
                    <div className="timeline-section">
                      <p>Tests</p>
                      <div className="timeline-tests">
                        {consultation.tests.map((test, testIndex) => (
                          <motion.div key={`${test.testName || test.name}-${testIndex}`} className="timeline-test" whileHover={{ y: -3 }}>
                            <strong>
                              <FlaskConical size={15} />
                              {test.testName || test.name}
                            </strong>
                            <span>Done {getTimeAgo(test.date || consultation.createdAt)}</span>
                            {test.result && <em>Result: {test.result}</em>}
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              </motion.article>
            );
          })}
        </div>
      )}
    </motion.section>
  );
};

export default Timeline;
