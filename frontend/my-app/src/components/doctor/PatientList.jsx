import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Users, AlertTriangle, Activity } from 'lucide-react';

const PatientList = ({ patients, loading, onSelectPatient, selectedPatientId }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const getTimeAgo = (date) => {
    if (!date) return 'Never';
    const days = Math.floor((new Date() - new Date(date)) / (1000 * 60 * 60 * 24));
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    return `${days} days ago`;
  };

  const getRiskConfig = (riskLevel) => {
    switch(riskLevel) {
      case 'HIGH': return { bg: 'bg-red-500/20', border: 'border-red-500/30', text: 'text-red-400', icon: <AlertTriangle size={14} />, label: 'Critical' };
      case 'MEDIUM': return { bg: 'bg-yellow-500/20', border: 'border-yellow-500/30', text: 'text-yellow-400', icon: <Activity size={14} />, label: 'Monitor' };
      default: return { bg: 'bg-green-500/20', border: 'border-green-500/30', text: 'text-green-400', icon: null, label: 'Stable' };
    }
  };

  const filteredPatients = patients.filter(p => 
    p.userId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p._id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="patient-list-loading">
        <div className="loading-spinner"></div>
        <p>Loading patients...</p>
      </div>
    );
  }

  return (
    <div className="patient-list">
      <div className="list-header">
        <h2>My Patients</h2>
        <div className="search-bar">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search patients..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="patients-container">
        {filteredPatients.length === 0 ? (
          <div className="empty-state">
            <Users size={48} />
            <p>No patients found</p>
          </div>
        ) : (
          filteredPatients.map((patient, idx) => {
            const risk = getRiskConfig(patient.riskLevel);
            return (
              <motion.div
                key={patient._id}
                className={`patient-card ${selectedPatientId === patient._id ? 'selected' : ''}`}
                initial={{ opacity: 1, x: 0 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ scale: 1.02, x: 5 }}
                onClick={() => onSelectPatient(patient)}
              >
                <div className="patient-avatar">
                  {patient.userId?.name?.charAt(0) || 'P'}
                </div>
                <div className="patient-info">
                  <h3>{patient.userId?.name || 'Unknown'}</h3>
                  <p className="patient-id">ID: {patient._id.slice(-6)}</p>
                  <div className="patient-meta">
                    <span className="patient-age">{patient.age || 30} yrs</span>
                    <span className="last-visit">Last visit: {getTimeAgo(patient.updatedAt)}</span>
                  </div>
                </div>
                <div className={`risk-indicator ${risk.bg} ${risk.border}`}>
                  {risk.icon}
                  <span className={risk.text}>{risk.label}</span>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      <style>{`
        .patient-list {
          height: 100%;
          display: flex;
          flex-direction: column;
        }

        .list-header {
          padding: 1.5rem;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }

        .list-header h2 {
          font-size: 1.2rem;
          margin-bottom: 1rem;
        }

        .search-bar {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(0,0,0,0.4);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 8px;
          padding: 0.5rem 0.8rem;
        }

        .search-bar input {
          flex: 1;
          background: none;
          border: none;
          color: white;
          outline: none;
        }

        .patients-container {
          flex: 1;
          overflow-y: auto;
          padding: 0.5rem;
        }

        .patient-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          margin-bottom: 0.5rem;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.05);
          border-radius: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .patient-card.selected {
          background: rgba(99,102,241,0.15);
          border-color: rgba(99,102,241,0.4);
        }

        .patient-avatar {
          width: 50px;
          height: 50px;
          background: linear-gradient(135deg, #6366f1, #a855f7);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.2rem;
          font-weight: bold;
        }

        .patient-info {
          flex: 1;
        }

        .patient-info h3 {
          font-size: 1rem;
          margin-bottom: 0.2rem;
        }

        .patient-id {
          font-size: 0.7rem;
          color: #64748b;
          margin-bottom: 0.3rem;
        }

        .patient-meta {
          display: flex;
          gap: 0.8rem;
          font-size: 0.7rem;
          color: #94a3b8;
        }

        .risk-indicator {
          display: flex;
          align-items: center;
          gap: 0.3rem;
          padding: 0.2rem 0.6rem;
          border-radius: 20px;
          font-size: 0.7rem;
          font-weight: 600;
        }

        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 3px solid rgba(99,102,241,0.3);
          border-top-color: #6366f1;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 2rem auto;
        }

        .empty-state {
          text-align: center;
          padding: 3rem;
          color: #64748b;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default PatientList;