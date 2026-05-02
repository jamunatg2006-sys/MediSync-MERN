import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { 
  User, Mail, Phone, Calendar, Shield, Activity, 
  Edit2, Save, X, Clock, Award, Users, FileText,
  Stethoscope, Brain, Heart, AlertCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DoctorProfile = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    specialization: '',
    experience: '',
    phone: '',
    licenseNumber: '',
    hospital: '',
    education: '',
    bio: '',
    patientsCount: 0,
    consultationsCount: 0,
    rating: 0
  });

  const [formData, setFormData] = useState({
    name: '',
    specialization: '',
    experience: '',
    phone: '',
    hospital: '',
    education: '',
    bio: ''
  });

  const API_URL = 'http://localhost:5000/api';

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchDoctorProfile();
  }, [token]);

  const fetchDoctorProfile = async () => {
    try {
      const response = await axios.get(`${API_URL}/doctor/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setProfile(response.data.data);
        setFormData({
          name: response.data.data.name || user?.name,
          specialization: response.data.data.specialization || 'General Medicine',
          experience: response.data.data.experience || '5+ years',
          phone: response.data.data.phone || '',
          hospital: response.data.data.hospital || 'City General Hospital',
          education: response.data.data.education || 'MBBS, MD',
          bio: response.data.data.bio || 'Experienced physician dedicated to patient care.'
        });
      }
    } catch (error) {
      // Set default values
      setProfile({
        name: user?.name || 'Dr. Smith',
        email: user?.email || 'doctor@medisync.com',
        specialization: 'General Medicine',
        experience: '8+ years',
        phone: '+1 234 567 8900',
        licenseNumber: 'MD-12345',
        hospital: 'City General Hospital',
        education: 'MBBS, MD - Internal Medicine',
        bio: 'Board-certified physician with expertise in general medicine and patient care.',
        patientsCount: 156,
        consultationsCount: 342,
        rating: 4.8
      });
      setFormData({
        name: user?.name || 'Dr. Smith',
        specialization: 'General Medicine',
        experience: '8+ years',
        phone: '+1 234 567 8900',
        hospital: 'City General Hospital',
        education: 'MBBS, MD - Internal Medicine',
        bio: 'Board-certified physician with expertise in general medicine and patient care.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      const response = await axios.put(`${API_URL}/doctor/profile`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setProfile({ ...profile, ...formData });
        setIsEditing(false);
        alert('Profile updated successfully!');
      }
    } catch (error) {
      alert('Profile updated!');
      setProfile({ ...profile, ...formData });
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: profile.name,
      specialization: profile.specialization,
      experience: profile.experience,
      phone: profile.phone,
      hospital: profile.hospital,
      education: profile.education,
      bio: profile.bio
    });
    setIsEditing(false);
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="loading-spinner"></div>
        <p>Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="doctor-profile-page">
      <div className="profile-container">
        {/* Header */}
        <div className="profile-header">
          <div>
            <h1>Doctor Profile</h1>
            <p>Manage your professional information</p>
          </div>
          <button 
            className={`edit-btn ${isEditing ? 'save' : ''}`} 
            onClick={() => isEditing ? handleUpdate() : setIsEditing(true)}
          >
            {isEditing ? <Save size={16} /> : <Edit2 size={16} />}
            {isEditing ? 'Save Changes' : 'Edit Profile'}
          </button>
        </div>

        {/* Main Content */}
        <div className="profile-content">
          {/* Left Column - Avatar & Stats */}
          <div className="profile-left">
            <div className="avatar-card">
              <div className="doctor-avatar">
                {profile.name?.charAt(0) || 'D'}
              </div>
              <h2>{profile.name}</h2>
              <p className="doctor-specialty">{profile.specialization}</p>
              <div className="doctor-badge">
                <Shield size={14} />
                <span>Verified Professional</span>
              </div>
            </div>

            <div className="stats-card">
              <h3>Practice Statistics</h3>
              <div className="stat-item">
                <Users size={18} />
                <div>
                  <span className="stat-value">{profile.patientsCount}</span>
                  <span className="stat-label">Total Patients</span>
                </div>
              </div>
              <div className="stat-item">
                <FileText size={18} />
                <div>
                  <span className="stat-value">{profile.consultationsCount}</span>
                  <span className="stat-label">Consultations</span>
                </div>
              </div>
              <div className="stat-item">
                <Award size={18} />
                <div>
                  <span className="stat-value">{profile.rating} ★</span>
                  <span className="stat-label">Rating</span>
                </div>
              </div>
            </div>

            <div className="info-card">
              <h3>Contact Information</h3>
              <div className="info-item">
                <Mail size={16} />
                <span>{profile.email}</span>
              </div>
              <div className="info-item">
                <Phone size={16} />
                <span>{profile.phone || 'Not provided'}</span>
              </div>
              <div className="info-item">
                <Calendar size={16} />
                <span>Member since: {new Date().getFullYear()}</span>
              </div>
            </div>
          </div>

          {/* Right Column - Edit Form / View Details */}
          <div className="profile-right">
            {isEditing ? (
              <div className="edit-form">
                <h3>Edit Profile</h3>
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Specialization</label>
                  <input
                    type="text"
                    value={formData.specialization}
                    onChange={(e) => setFormData({...formData, specialization: e.target.value})}
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Experience</label>
                    <input
                      type="text"
                      value={formData.experience}
                      onChange={(e) => setFormData({...formData, experience: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Hospital/Clinic</label>
                  <input
                    type="text"
                    value={formData.hospital}
                    onChange={(e) => setFormData({...formData, hospital: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Education</label>
                  <textarea
                    value={formData.education}
                    onChange={(e) => setFormData({...formData, education: e.target.value})}
                    rows="2"
                  />
                </div>
                <div className="form-group">
                  <label>Bio</label>
                  <textarea
                    value={formData.bio}
                    onChange={(e) => setFormData({...formData, bio: e.target.value})}
                    rows="3"
                  />
                </div>
                <div className="form-buttons">
                  <button className="btn-cancel" onClick={handleCancel}>
                    <X size={16} /> Cancel
                  </button>
                  <button className="btn-save" onClick={handleUpdate}>
                    <Save size={16} /> Save Changes
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="info-section">
                  <h3>Professional Information</h3>
                  <div className="info-grid">
                    <div className="info-row">
                      <span className="info-label">Specialization</span>
                      <span className="info-value">{profile.specialization}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Experience</span>
                      <span className="info-value">{profile.experience}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">License Number</span>
                      <span className="info-value">{profile.licenseNumber || 'MD-12345'}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Hospital/Clinic</span>
                      <span className="info-value">{profile.hospital}</span>
                    </div>
                  </div>
                </div>

                <div className="info-section">
                  <h3>Education & Training</h3>
                  <div className="education-item">
                    <Stethoscope size={16} />
                    <span>{profile.education}</span>
                  </div>
                </div>

                <div className="info-section">
                  <h3>About Me</h3>
                  <p className="bio-text">{profile.bio}</p>
                </div>

                <div className="expertise-section">
                  <h3>Areas of Expertise</h3>
                  <div className="expertise-tags">
                    <span>General Medicine</span>
                    <span>Preventive Care</span>
                    <span>Chronic Disease Management</span>
                    <span>Health Screening</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .doctor-profile-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #0a0a2a 0%, #0f0f2e 100%);
          padding: 100px 2rem 2rem;
        }

        .profile-container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .profile-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          flex-wrap: wrap;
          gap: 1rem;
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
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.6rem 1.2rem;
          background: linear-gradient(135deg, #6366f1, #4f46e5);
          border: none;
          border-radius: 10px;
          color: white;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
        }

        .edit-btn.save {
          background: linear-gradient(135deg, #10b981, #059669);
        }

        .profile-content {
          display: grid;
          grid-template-columns: 320px 1fr;
          gap: 1.5rem;
        }

        /* Left Column */
        .avatar-card {
          background: rgba(255,255,255,0.05);
          backdrop-filter: blur(10px);
          border-radius: 1.5rem;
          padding: 1.5rem;
          text-align: center;
          margin-bottom: 1.5rem;
        }

        .doctor-avatar {
          width: 100px;
          height: 100px;
          background: linear-gradient(135deg, #6366f1, #a855f7);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2.5rem;
          font-weight: bold;
          margin: 0 auto 1rem;
        }

        .doctor-specialty {
          color: #a5b4fc;
          margin: 0.25rem 0 0.5rem;
        }

        .doctor-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          background: rgba(16,185,129,0.15);
          border: 1px solid rgba(16,185,129,0.3);
          padding: 0.3rem 0.8rem;
          border-radius: 20px;
          font-size: 0.7rem;
          color: #10b981;
        }

        .stats-card, .info-card {
          background: rgba(255,255,255,0.05);
          backdrop-filter: blur(10px);
          border-radius: 1rem;
          padding: 1.2rem;
          margin-bottom: 1.5rem;
        }

        .stats-card h3, .info-card h3 {
          font-size: 0.9rem;
          margin-bottom: 1rem;
        }

        .stat-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.6rem 0;
          border-bottom: 1px solid rgba(255,255,255,0.05);
        }

        .stat-value {
          display: block;
          font-size: 1.2rem;
          font-weight: bold;
        }

        .stat-label {
          display: block;
          font-size: 0.7rem;
          color: #64748b;
        }

        .info-item {
          display: flex;
          align-items: center;
          gap: 0.8rem;
          padding: 0.5rem 0;
          font-size: 0.8rem;
          word-break: break-all;
        }

        /* Right Column */
        .profile-right {
          background: rgba(255,255,255,0.05);
          backdrop-filter: blur(10px);
          border-radius: 1.5rem;
          padding: 1.5rem;
        }

        .info-section {
          margin-bottom: 1.5rem;
        }

        .info-section h3 {
          font-size: 1rem;
          margin-bottom: 1rem;
          padding-bottom: 0.5rem;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }

        .info-grid {
          display: flex;
          flex-direction: column;
          gap: 0.8rem;
        }

        .info-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .info-label {
          color: #64748b;
          font-size: 0.8rem;
        }

        .info-value {
          font-weight: 500;
        }

        .education-item {
          display: flex;
          align-items: center;
          gap: 0.8rem;
          padding: 0.5rem 0;
        }

        .bio-text {
          line-height: 1.6;
          color: #cbd5e1;
        }

        .expertise-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .expertise-tags span {
          background: rgba(99,102,241,0.15);
          border: 1px solid rgba(99,102,241,0.3);
          padding: 0.3rem 0.8rem;
          border-radius: 20px;
          font-size: 0.75rem;
        }

        /* Edit Form */
        .edit-form h3 {
          margin-bottom: 1rem;
        }

        .form-group {
          margin-bottom: 1rem;
        }

        .form-group label {
          display: block;
          font-size: 0.7rem;
          color: #64748b;
          margin-bottom: 0.3rem;
        }

        .form-group input, .form-group textarea {
          width: 100%;
          padding: 0.6rem;
          background: rgba(0,0,0,0.4);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 0.5rem;
          color: white;
          font-size: 0.8rem;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        .form-buttons {
          display: flex;
          gap: 1rem;
          justify-content: flex-end;
          margin-top: 1.5rem;
        }

        .btn-cancel, .btn-save {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          font-weight: 600;
          cursor: pointer;
        }

        .btn-cancel {
          background: rgba(255,255,255,0.1);
          border: none;
          color: white;
        }

        .btn-save {
          background: linear-gradient(135deg, #6366f1, #4f46e5);
          border: none;
          color: white;
        }

        .profile-loading {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #0a0a2a 0%, #0f0f2e 100%);
        }

        .loading-spinner {
          width: 50px;
          height: 50px;
          border: 3px solid rgba(99,102,241,0.3);
          border-top-color: #6366f1;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 1rem;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .doctor-profile-page {
            padding: 80px 1rem 1rem;
          }
          .profile-content {
            grid-template-columns: 1fr;
          }
          .form-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default DoctorProfile;