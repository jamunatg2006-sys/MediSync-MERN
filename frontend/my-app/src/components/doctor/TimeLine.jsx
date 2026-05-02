import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, Stethoscope, FileText } from 'lucide-react';

const Timeline = ({ consultations }) => {
  const getTimeAgo = (date) => {
    const minutes = Math.floor((new Date() - new Date(date)) / (1000 * 60));
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days === 1 ? '' : 's'} ago`;
  };

  if (!consultations || consultations.length === 0) {
    return (
      <div className="timeline-empty">
        <Stethoscope size={48} />
        <p>No consultations yet</p>
        <span>Add a consultation to start the timeline</span>
      </div>
    );
  }

  return (
    <div className="timeline-container">
      <div className="timeline-header">
        <Calendar size={20} />
        <h3>Medical Timeline</h3>
      </div>

      <div className="timeline-list">
        {[...consultations].reverse().map((consultation, idx) => (
          <motion.div
            key={idx}
            className="timeline-item"
            initial={{ opacity: 1, x: 0 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0 }}
          >
            <div className="timeline-dot"></div>
            <div className="timeline-content">
              <div className="timeline-date">
                <Clock size={12} />
                <span>{getTimeAgo(consultation.createdAt)}</span>
                <span className="date-full">
                  {new Date(consultation.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="timeline-symptoms">
                <strong>Symptoms:</strong>
                <div className="symptoms-tags">
                  {consultation.symptoms?.map((s, i) => (
                    <span key={i} className="symptom-tag">{s}</span>
                  ))}
                </div>
              </div>
              {consultation.notes && (
                <div className="timeline-notes">
                  <strong>Notes:</strong>
                  <p>{consultation.notes}</p>
                </div>
              )}
              {consultation.tests?.length > 0 && (
                <div className="timeline-tests">
                  <strong>Tests:</strong>
                  <div className="tests-list">
                    {consultation.tests.map((test, i) => (
                      <span key={i} className="test-tag">{test.testName}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      <style>{`
        .timeline-container {
          background: rgba(255,255,255,0.05);
          border-radius: 1rem;
          padding: 1.5rem;
          height: 100%;
          overflow-y: auto;
        }

        .timeline-empty {
          text-align: center;
          padding: 2rem;
          color: #64748b;
        }

        .timeline-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1.5rem;
        }

        .timeline-header h3 {
          font-size: 1rem;
          font-weight: 600;
        }

        .timeline-list {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .timeline-item {
          display: flex;
          gap: 1rem;
          position: relative;
        }

        .timeline-dot {
          width: 10px;
          height: 10px;
          background: #6366f1;
          border-radius: 50%;
          margin-top: 4px;
          position: relative;
        }

        .timeline-item::before {
          content: '';
          position: absolute;
          left: 4px;
          top: 20px;
          bottom: -20px;
          width: 2px;
          background: linear-gradient(180deg, #6366f1, transparent);
        }

        .timeline-item:last-child::before {
          display: none;
        }

        .timeline-content {
          flex: 1;
          background: rgba(255,255,255,0.03);
          border-radius: 0.75rem;
          padding: 1rem;
        }

        .timeline-date {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.7rem;
          color: #64748b;
          margin-bottom: 0.5rem;
        }

        .date-full {
          color: #475569;
        }

        .timeline-symptoms, .timeline-notes, .timeline-tests {
          margin-top: 0.5rem;
        }

        .timeline-symptoms strong, .timeline-notes strong, .timeline-tests strong {
          font-size: 0.7rem;
          color: #64748b;
          display: block;
          margin-bottom: 0.3rem;
        }

        .symptoms-tags, .tests-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .symptom-tag {
          background: rgba(99,102,241,0.15);
          padding: 0.2rem 0.6rem;
          border-radius: 20px;
          font-size: 0.7rem;
        }

        .test-tag {
          background: rgba(16,185,129,0.15);
          padding: 0.2rem 0.6rem;
          border-radius: 20px;
          font-size: 0.7rem;
          color: #10b981;
        }

        .timeline-notes p {
          font-size: 0.8rem;
          color: #cbd5e1;
          line-height: 1.4;
        }
      `}</style>
    </div>
  );
};

export default Timeline;