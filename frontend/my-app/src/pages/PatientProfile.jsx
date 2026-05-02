import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import {
  User, Mail, Phone, Calendar, Heart, Droplet,
  AlertTriangle, Shield, Smartphone, QrCode,
  Download, Share2, Copy, CheckCircle, X,
  Activity, Brain, Stethoscope, FileText, Clock,
  Zap, Bell, Lock, Eye, ExternalLink
} from 'lucide-react';

const PatientProfile = () => {
  const { user, token } = useAuth();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '',
    bloodGroup: '',
    allergies: [],
    medicalHistory: [],
    emergencyContact: {
      name: '',
      phone: '',
      relation: ''
    }
  });

  const API_URL = 'http://localhost:5000/api';

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, [token]);

  const fetchPatientData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/patient/me`);
      if (response.data.success) {
        setPatient(response.data.data);
        setFormData({
          name: response.data.data.name || '',
          age: response.data.data.age || '',
          gender: response.data.data.gender || '',
          bloodGroup: response.data.data.bloodGroup || '',
          allergies: response.data.data.allergies || [],
          medicalHistory: response.data.data.medicalHistory || [],
          emergencyContact: response.data.data.emergencyContact || { name: '', phone: '', relation: '' }
        });
      }
    } catch (error) {
      console.error('Error fetching patient:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatientData();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(`${API_URL}/patient/update`, formData);
      if (response.data.success) {
        setPatient(response.data.data);
        setEditMode(false);
        alert('Profile updated successfully!');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile');
    }
  };

  const handleCopyEmergencyInfo = () => {
    const emergencyInfo = `
🚨 EMERGENCY MEDICAL INFO - ${patient?.name || 'Patient'}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🩸 Blood Group: ${patient?.bloodGroup || 'Not specified'}
⚠️ Allergies: ${patient?.allergies?.join(', ') || 'None'}
💊 Conditions: ${patient?.medicalHistory?.join(', ') || 'None'}
📞 Emergency Contact: ${patient?.emergencyContact?.name || 'N/A'} (${patient?.emergencyContact?.relation || ''})
📱 Phone: ${patient?.emergencyContact?.phone || 'N/A'}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⏰ Last Updated: ${new Date(patient?.updatedAt).toLocaleString()}
    `;
    navigator.clipboard.writeText(emergencyInfo);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getLastUpdatedDays = () => {
    if (!patient?.updatedAt) return 'Not updated';
    const days = Math.floor((new Date() - new Date(patient.updatedAt)) / (1000 * 60 * 60 * 24));
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    return `${days} days ago`;
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="loading-spinner"></div>
        <p>Loading your profile...</p>
      </div>
    );
  }

  return (
    <div className="patient-profile">
      {/* Header */}
      <div className="profile-header">
        <div className="header-content">
          <h1>My Profile</h1>
          <p>Manage your personal health information</p>
        </div>
        <button className="edit-btn" onClick={() => setEditMode(!editMode)}>
          {editMode ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>

      {/* Profile Grid */}
      <div className="profile-grid">
        
        {/* Personal Information Card */}
        <div className="glass-card personal-info">
          <div className="card-header">
            <User size={22} />
            <h2>Personal Information</h2>
          </div>
          
          {editMode ? (
            <form onSubmit={handleUpdateProfile}>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Age</label>
                  <input
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData({...formData, age: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Gender</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({...formData, gender: e.target.value})}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Blood Group</label>
                <select
                  value={formData.bloodGroup}
                  onChange={(e) => setFormData({...formData, bloodGroup: e.target.value})}
                >
                  <option value="">Select</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>
              <div className="form-group">
                <label>Allergies (comma separated)</label>
                <input
                  type="text"
                  value={formData.allergies.join(', ')}
                  onChange={(e) => setFormData({...formData, allergies: e.target.value.split(',').map(s => s.trim())})}
                  placeholder="Penicillin, Peanuts, Latex"
                />
              </div>
              <div className="form-group">
                <label>Medical Conditions (comma separated)</label>
                <input
                  type="text"
                  value={formData.medicalHistory.join(', ')}
                  onChange={(e) => setFormData({...formData, medicalHistory: e.target.value.split(',').map(s => s.trim())})}
                  placeholder="Hypertension, Diabetes, Asthma"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Emergency Contact Name</label>
                  <input
                    type="text"
                    value={formData.emergencyContact.name}
                    onChange={(e) => setFormData({...formData, emergencyContact: {...formData.emergencyContact, name: e.target.value}})}
                  />
                </div>
                <div className="form-group">
                  <label>Emergency Contact Phone</label>
                  <input
                    type="text"
                    value={formData.emergencyContact.phone}
                    onChange={(e) => setFormData({...formData, emergencyContact: {...formData.emergencyContact, phone: e.target.value}})}
                  />
                </div>
              </div>
              <button type="submit" className="save-btn">Save Changes</button>
            </form>
          ) : (
            <div className="info-list">
              <div className="info-item">
                <span className="info-label">Full Name</span>
                <span className="info-value">{patient?.name || 'Not set'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Age / Gender</span>
                <span className="info-value">{patient?.age || 'N/A'} yrs • {patient?.gender || 'N/A'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Blood Group</span>
                <span className="info-value blood-group">{patient?.bloodGroup || 'Not specified'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Email</span>
                <span className="info-value">{user?.email}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Member Since</span>
                <span className="info-value">{new Date(patient?.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          )}
        </div>

        {/* Emergency Smart Profile Card - MAIN FEATURE */}
        <div className="glass-card emergency-card">
          <div className="emergency-glow"></div>
          <div className="card-header">
            <AlertTriangle size={22} className="emergency-icon" />
            <h2>Emergency Smart Profile</h2>
            <span className="emergency-badge">LIFESAVING</span>
          </div>
          
          <div className="emergency-content">
            <div className="critical-info">
              <div className="critical-item blood">
                <div className="critical-icon">
                  <Droplet size={24} />
                </div>
                <div className="critical-details">
                  <span className="critical-label">Blood Group</span>
                  <span className="critical-value">{patient?.bloodGroup || 'Not Specified'}</span>
                </div>
              </div>
              
              <div className="critical-item allergies">
                <div className="critical-icon">
                  <AlertTriangle size={24} />
                </div>
                <div className="critical-details">
                  <span className="critical-label">Allergies</span>
                  <span className="critical-value">
                    {patient?.allergies?.length > 0 ? patient.allergies.join(', ') : 'No known allergies'}
                  </span>
                </div>
              </div>
              
              <div className="critical-item conditions">
                <div className="critical-icon">
                  <Heart size={24} />
                </div>
                <div className="critical-details">
                  <span className="critical-label">Chronic Conditions</span>
                  <span className="critical-value">
                    {patient?.medicalHistory?.length > 0 ? patient.medicalHistory.join(', ') : 'No chronic conditions'}
                  </span>
                </div>
              </div>
              
              <div className="critical-item contact">
                <div className="critical-icon">
                  <Phone size={24} />
                </div>
                <div className="critical-details">
                  <span className="critical-label">Emergency Contact</span>
                  <span className="critical-value">
                    {patient?.emergencyContact?.name || 'Not set'} 
                    {patient?.emergencyContact?.phone && ` • ${patient.emergencyContact.phone}`}
                  </span>
                </div>
              </div>
            </div>

            <div className="emergency-actions">
              <button 
                className="generate-emergency-btn"
                onClick={() => setShowEmergencyModal(true)}
              >
                <Eye size={18} />
                <span>Generate Emergency View</span>
                <ExternalLink size={16} />
              </button>
              
              <button 
                className="copy-emergency-btn"
                onClick={handleCopyEmergencyInfo}
              >
                {copied ? <CheckCircle size={18} /> : <Copy size={18} />}
                <span>{copied ? 'Copied!' : 'Copy Emergency Info'}</span>
              </button>
            </div>

            <div className="emergency-footer">
              <Clock size={14} />
              <span>Last updated {getLastUpdatedDays()}</span>
              <Bell size={14} />
              <span>Update regularly for accuracy</span>
            </div>
          </div>
        </div>

        {/* Medical Summary Card */}
        <div className="glass-card medical-summary">
          <div className="card-header">
            <Activity size={22} />
            <h2>Medical Summary</h2>
          </div>
          <div className="summary-content">
            <div className="summary-item">
              <span className="summary-label">Allergies</span>
              <div className="summary-tags">
                {patient?.allergies?.length > 0 ? (
                  patient.allergies.map((allergy, i) => (
                    <span key={i} className="tag allergy">{allergy}</span>
                  ))
                ) : (
                  <span className="no-data">No allergies recorded</span>
                )}
              </div>
            </div>
            <div className="summary-item">
              <span className="summary-label">Medical Conditions</span>
              <div className="summary-tags">
                {patient?.medicalHistory?.length > 0 ? (
                  patient.medicalHistory.map((condition, i) => (
                    <span key={i} className="tag condition">{condition}</span>
                  ))
                ) : (
                  <span className="no-data">No conditions recorded</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Emergency View Modal */}
      <AnimatePresence>
        {showEmergencyModal && (
          <motion.div 
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowEmergencyModal(false)}
          >
            <motion.div 
              className="emergency-modal"
              initial={{ scale: 0.9, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 50 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="emergency-modal-header">
                <AlertTriangle size={28} />
                <h2>Emergency Medical Information</h2>
                <button className="modal-close" onClick={() => setShowEmergencyModal(false)}>×</button>
              </div>
              
              <div className="emergency-modal-body">
                <div className="emergency-patient-name">
                  {patient?.name || 'Patient'}
                </div>
                
                <div className="emergency-blood-section">
                  <div className="blood-label">BLOOD GROUP</div>
                  <div className="blood-value">{patient?.bloodGroup || 'Not Specified'}</div>
                </div>
                
                <div className="emergency-allergies-section">
                  <div className="allergies-label">ALLERGIES</div>
                  <div className="allergies-value">
                    {patient?.allergies?.length > 0 ? (
                      patient.allergies.map((a, i) => (
                        <span key={i} className="allergy-tag">{a}</span>
                      ))
                    ) : (
                      'No known allergies'
                    )}
                  </div>
                </div>
                
                <div className="emergency-contact-section">
                  <div className="contact-label">EMERGENCY CONTACT</div>
                  <div className="contact-value">
                    <div>{patient?.emergencyContact?.name || 'Not set'}</div>
                    <div className="contact-phone">{patient?.emergencyContact?.phone || 'No phone'}</div>
                    <div className="contact-relation">{patient?.emergencyContact?.relation || ''}</div>
                  </div>
                </div>
                
                <div className="emergency-note">
                  <Shield size={16} />
                  <span>This information is accessible during emergencies for faster medical response.</span>
                </div>
                
                <div className="emergency-timestamp">
                  <Clock size={12} />
                  <span>Last updated: {new Date(patient?.updatedAt).toLocaleString()}</span>
                </div>
              </div>
              
              <div className="emergency-modal-footer">
                <button className="close-modal-btn" onClick={() => setShowEmergencyModal(false)}>
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .patient-profile {
          min-height: 100vh;
          background: linear-gradient(135deg, #0a0a2a 0%, #0f0f2e 25%, #1a1a3a 50%, #0f0f2e 75%, #0a0a2a 100%);
          padding: 80px 2rem 2rem;
        }

        .profile-loading {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          background: linear-gradient(135deg, #0a0a2a 0%, #0f0f2e 100%);
        }

        .loading-spinner {
          width: 50px;
          height: 50px;
          border: 3px solid rgba(99,102,241,0.3);
          border-top-color: #6366f1;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .profile-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .profile-header h1 {
          font-size: 1.8rem;
          font-weight: 700;
          background: linear-gradient(135deg, #fff, #a5b4fc);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .profile-header p {
          color: #94a3b8;
          margin-top: 0.25rem;
        }

        .edit-btn {
          background: rgba(99,102,241,0.2);
          border: 1px solid rgba(99,102,241,0.3);
          padding: 0.6rem 1.2rem;
          border-radius: 10px;
          color: #a5b4fc;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .edit-btn:hover {
          background: rgba(99,102,241,0.3);
        }

        .profile-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.5rem;
        }

        .glass-card {
          background: rgba(255,255,255,0.05);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 1.5rem;
          padding: 1.5rem;
          transition: all 0.3s ease;
        }

        .glass-card:hover {
          border-color: rgba(99,102,241,0.3);
        }

        .card-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
          padding-bottom: 0.75rem;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }

        .card-header h2 {
          font-size: 1.2rem;
          font-weight: 600;
          flex: 1;
        }

        /* Emergency Card */
        .emergency-card {
          position: relative;
          overflow: hidden;
          border-color: rgba(239,68,68,0.3);
          background: linear-gradient(135deg, rgba(239,68,68,0.05), rgba(255,255,255,0.02));
        }

        .emergency-glow {
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle, rgba(239,68,68,0.1), transparent);
          animation: emergencyPulse 3s ease-in-out infinite;
          pointer-events: none;
        }

        @keyframes emergencyPulse {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.8; }
        }

        .emergency-icon {
          color: #ef4444;
        }

        .emergency-badge {
          background: rgba(239,68,68,0.2);
          border: 1px solid rgba(239,68,68,0.3);
          padding: 0.2rem 0.6rem;
          border-radius: 20px;
          font-size: 0.6rem;
          font-weight: 600;
          color: #ef4444;
        }

        .emergency-content {
          position: relative;
          z-index: 1;
        }

        .critical-info {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .critical-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          background: rgba(0,0,0,0.3);
          border-radius: 1rem;
          transition: all 0.3s ease;
        }

        .critical-item:hover {
          background: rgba(0,0,0,0.5);
          transform: translateX(5px);
        }

        .critical-icon {
          width: 45px;
          height: 45px;
          background: rgba(255,255,255,0.05);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .critical-details {
          flex: 1;
        }

        .critical-label {
          display: block;
          font-size: 0.7rem;
          color: #64748b;
          margin-bottom: 0.2rem;
        }

        .critical-value {
          font-size: 1rem;
          font-weight: 500;
        }

        .blood .critical-value {
          color: #ef4444;
          font-weight: bold;
          font-size: 1.2rem;
        }

        .allergies .critical-value {
          color: #f59e0b;
        }

        .emergency-actions {
          display: flex;
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .generate-emergency-btn, .copy-emergency-btn {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.75rem;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .generate-emergency-btn {
          background: linear-gradient(135deg, #ef4444, #dc2626);
          border: none;
          color: white;
        }

        .generate-emergency-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 20px rgba(239,68,68,0.4);
        }

        .copy-emergency-btn {
          background: rgba(255,255,255,0.1);
          border: 1px solid rgba(255,255,255,0.2);
          color: #cbd5e1;
        }

        .copy-emergency-btn:hover {
          background: rgba(255,255,255,0.2);
        }

        .emergency-footer {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding-top: 1rem;
          border-top: 1px solid rgba(255,255,255,0.1);
          font-size: 0.7rem;
          color: #64748b;
        }

        /* Info List */
        .info-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .info-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .info-label {
          font-size: 0.8rem;
          color: #64748b;
        }

        .info-value {
          font-size: 0.9rem;
          font-weight: 500;
        }

        .blood-group {
          font-weight: bold;
          color: #ef4444;
        }

        /* Form Styles */
        .form-group {
          margin-bottom: 1rem;
        }

        .form-group label {
          display: block;
          font-size: 0.8rem;
          color: #94a3b8;
          margin-bottom: 0.3rem;
        }

        .form-group input, .form-group select, .form-group textarea {
          width: 100%;
          padding: 0.7rem;
          background: rgba(0,0,0,0.4);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 8px;
          color: white;
          font-size: 0.9rem;
          outline: none;
        }

        .form-group input:focus, .form-group select:focus {
          border-color: #6366f1;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        .save-btn {
          width: 100%;
          background: linear-gradient(135deg, #6366f1, #4f46e5);
          border: none;
          padding: 0.7rem;
          border-radius: 8px;
          color: white;
          font-weight: 600;
          cursor: pointer;
          margin-top: 1rem;
        }

        /* Summary Tags */
        .summary-content {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .summary-item {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .summary-label {
          font-size: 0.8rem;
          color: #64748b;
        }

        .summary-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .tag {
          padding: 0.3rem 0.8rem;
          border-radius: 20px;
          font-size: 0.8rem;
        }

        .tag.allergy {
          background: rgba(239,68,68,0.15);
          border: 1px solid rgba(239,68,68,0.3);
          color: #ef4444;
        }

        .tag.condition {
          background: rgba(99,102,241,0.15);
          border: 1px solid rgba(99,102,241,0.3);
          color: #a5b4fc;
        }

        .no-data {
          color: #64748b;
          font-size: 0.8rem;
        }

        /* Emergency Modal */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.9);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .emergency-modal {
          background: linear-gradient(135deg, #1a1a3a, #0f0f2e);
          border: 2px solid rgba(239,68,68,0.4);
          border-radius: 2rem;
          width: 90%;
          max-width: 500px;
          overflow: hidden;
          box-shadow: 0 0 50px rgba(239,68,68,0.3);
        }

        .emergency-modal-header {
          background: rgba(239,68,68,0.1);
          padding: 1.5rem;
          text-align: center;
          border-bottom: 1px solid rgba(239,68,68,0.3);
          position: relative;
        }

        .emergency-modal-header h2 {
          margin-top: 0.5rem;
          font-size: 1.3rem;
        }

        .modal-close {
          position: absolute;
          top: 1rem;
          right: 1.5rem;
          background: none;
          border: none;
          color: white;
          font-size: 2rem;
          cursor: pointer;
        }

        .emergency-modal-body {
          padding: 2rem;
        }

        .emergency-patient-name {
          text-align: center;
          font-size: 1.5rem;
          font-weight: bold;
          margin-bottom: 1.5rem;
        }

        .emergency-blood-section {
          text-align: center;
          margin-bottom: 1.5rem;
          padding: 1rem;
          background: rgba(239,68,68,0.1);
          border-radius: 1rem;
        }

        .blood-label {
          font-size: 0.7rem;
          color: #ef4444;
          letter-spacing: 2px;
          margin-bottom: 0.5rem;
        }

        .blood-value {
          font-size: 3rem;
          font-weight: bold;
          color: #ef4444;
        }

        .emergency-allergies-section {
          margin-bottom: 1.5rem;
          padding: 1rem;
          background: rgba(245,158,11,0.1);
          border-radius: 1rem;
        }

        .allergies-label {
          font-size: 0.7rem;
          color: #f59e0b;
          margin-bottom: 0.5rem;
        }

        .allergies-value {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .allergy-tag {
          background: rgba(245,158,11,0.2);
          padding: 0.3rem 0.8rem;
          border-radius: 20px;
          font-size: 0.8rem;
        }

        .emergency-contact-section {
          margin-bottom: 1.5rem;
          padding: 1rem;
          background: rgba(16,185,129,0.1);
          border-radius: 1rem;
        }

        .contact-label {
          font-size: 0.7rem;
          color: #10b981;
          margin-bottom: 0.5rem;
        }

        .contact-value {
          font-size: 1rem;
        }

        .contact-phone {
          font-size: 1.2rem;
          font-weight: bold;
          margin-top: 0.3rem;
        }

        .contact-relation {
          font-size: 0.8rem;
          color: #94a3b8;
          margin-top: 0.2rem;
        }

        .emergency-note {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.8rem;
          background: rgba(99,102,241,0.1);
          border-radius: 0.5rem;
          font-size: 0.8rem;
          color: #94a3b8;
          margin-bottom: 1rem;
        }

        .emergency-timestamp {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.7rem;
          color: #64748b;
        }

        .emergency-modal-footer {
          padding: 1rem 2rem 2rem;
          text-align: center;
        }

        .close-modal-btn {
          background: linear-gradient(135deg, #ef4444, #dc2626);
          border: none;
          padding: 0.8rem 2rem;
          border-radius: 10px;
          color: white;
          font-weight: 600;
          cursor: pointer;
          width: 100%;
        }

        @media (max-width: 968px) {
          .profile-grid {
            grid-template-columns: 1fr;
          }
          
          .patient-profile {
            padding: 80px 1rem 1rem;
          }
          
          .emergency-actions {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

export default PatientProfile;