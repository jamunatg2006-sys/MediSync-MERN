import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import {
  Activity,
  Clock,
  FileText,
  ListFilter,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  Users
} from 'lucide-react';
import { getTimeAgo } from '../utils/timeIntelligence';
import '../styles/AdminDashboard.css';

const API_URL = 'http://localhost:5000/api';

const AdminDashboard = () => {
  const { user, token } = useAuth();
  const [activeSection, setActiveSection] = useState('overview');
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPatients: 0,
    totalDoctors: 0,
    totalConsultations: 0
  });
  const [loading, setLoading] = useState(true);
  const [logsLoading, setLogsLoading] = useState(false);
  const [roleFilter, setRoleFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common.Authorization = `Bearer ${token}`;
    }
  }, [token]);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [usersResponse, patientsResponse, statsResponse] = await Promise.all([
        axios.get(`${API_URL}/admin/users`),
        axios.get(`${API_URL}/admin/patients`),
        axios.get(`${API_URL}/admin/stats`)
      ]);

      const users = usersResponse.data.data || [];
      setDoctors(users.filter((item) => item.role === 'doctor'));
      setPatients(patientsResponse.data.data || []);
      setStats(statsResponse.data.data || stats);
    } catch (error) {
      console.error('Error fetching admin data:', error);
      alert('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      setLogsLoading(true);
      const params = {};
      if (roleFilter) params.role = roleFilter;
      if (actionFilter) params.action = actionFilter;
      const response = await axios.get(`${API_URL}/admin/logs`, { params });
      setLogs(response.data.data || []);
    } catch (error) {
      console.error('Error fetching audit logs:', error);
      alert('Failed to load audit logs');
    } finally {
      setLogsLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchAdminData();
  }, [token]);

  useEffect(() => {
    if (token && activeSection === 'audit') fetchAuditLogs();
  }, [token, activeSection, roleFilter, actionFilter]);

  const handleAssignDoctor = async (patientId, doctorId) => {
    if (!doctorId) return;

    try {
      await axios.put(`${API_URL}/admin/assign-doctor`, { patientId, doctorId });
      await fetchAdminData();
    } catch (error) {
      console.error('Error assigning doctor:', error);
      alert('Failed to assign doctor');
    }
  };

  const today = new Date().toDateString();
  const auditStats = {
    actionsToday: logs.filter((log) => new Date(log.timestamp).toDateString() === today).length,
    loginsToday: logs.filter((log) => log.action === 'LOGIN' && new Date(log.timestamp).toDateString() === today).length,
    consultationsAdded: logs.filter((log) => log.action === 'ADD_CONSULTATION').length
  };

  return (
    <main className="admin-dashboard-shell">
      <div className="admin-dashboard-bg" />
      <div className="admin-dashboard-container">
        <header className="admin-header">
          <div>
            <p>MediSync AI Admin Console</p>
            <h1>Admin Dashboard</h1>
            <span>Welcome, {user?.name || 'Admin'}</span>
          </div>
        </header>

        <nav className="admin-nav">
          <button className={activeSection === 'overview' ? 'active' : ''} onClick={() => setActiveSection('overview')}>
            <Activity size={16} />
            Overview
          </button>
          <button className={activeSection === 'assignments' ? 'active' : ''} onClick={() => setActiveSection('assignments')}>
            <UserCheck size={16} />
            Assign Doctors
          </button>
          <button className={activeSection === 'audit' ? 'active' : ''} onClick={() => setActiveSection('audit')}>
            <ShieldCheck size={16} />
            Audit Logs
          </button>
        </nav>

        {activeSection === 'overview' && <OverviewSection stats={stats} />}

        {activeSection === 'assignments' && (
          <AssignmentsSection
            patients={patients}
            doctors={doctors}
            loading={loading}
            onAssignDoctor={handleAssignDoctor}
          />
        )}

        {activeSection === 'audit' && (
          <AuditLogsSection
            logs={logs}
            logsLoading={logsLoading}
            auditStats={auditStats}
            roleFilter={roleFilter}
            actionFilter={actionFilter}
            setRoleFilter={setRoleFilter}
            setActionFilter={setActionFilter}
          />
        )}
      </div>
    </main>
  );
};

const OverviewSection = ({ stats }) => (
  <section className="admin-section">
    <div className="admin-stats-grid">
      <StatCard icon={Users} tone="blue" label="Total Users" value={stats.totalUsers} />
      <StatCard icon={Activity} tone="green" label="Active Patients" value={stats.totalPatients} />
      <StatCard icon={FileText} tone="purple" label="Consultations" value={stats.totalConsultations} />
      <StatCard icon={Clock} tone="orange" label="Total Doctors" value={stats.totalDoctors} />
    </div>

    <div className="admin-content-card">
      <div className="admin-section-header">
        <div>
          <h2>System Overview</h2>
          <p>High-level healthcare platform activity and user distribution.</p>
        </div>
        <Activity size={24} />
      </div>
      <div className="overview-grid">
        <div>
          <strong>{stats.totalPatients}</strong>
          <span>Patients monitored</span>
        </div>
        <div>
          <strong>{stats.totalDoctors}</strong>
          <span>Doctors available</span>
        </div>
        <div>
          <strong>{stats.totalConsultations}</strong>
          <span>Clinical records created</span>
        </div>
      </div>
    </div>
  </section>
);

const AssignmentsSection = ({ patients, doctors, loading, onAssignDoctor }) => (
  <section className="admin-section">
    <div className="admin-content-card">
      <div className="admin-section-header">
        <div>
          <h2>Assign Doctors</h2>
          <p>Choose which doctor is responsible for each patient.</p>
        </div>
        <UserCheck size={24} />
      </div>

      {loading ? (
        <div className="admin-empty-state">Loading patients and doctors...</div>
      ) : patients.length === 0 ? (
        <div className="admin-empty-state">No patients found.</div>
      ) : (
        <div className="assignment-table">
          <div className="assignment-row assignment-head">
            <span>Patient</span>
            <span>Current Doctor</span>
            <span>Choose Doctor</span>
          </div>
          {patients.map((patient) => (
            <div className="assignment-row" key={patient._id}>
              <div className="person-cell">
                <Users size={18} />
                <div>
                  <strong>{patient.userId?.name || patient.name || 'Patient'}</strong>
                  <small>{patient.userId?.email || 'No email'}</small>
                </div>
              </div>
              <div className="person-cell muted">
                <Stethoscope size={18} />
                <div>
                  <strong>{patient.assignedDoctorId?.name || 'Not assigned'}</strong>
                  <small>{patient.assignedDoctorId?.email || 'Select a doctor'}</small>
                </div>
              </div>
              <select
                value={patient.assignedDoctorId?._id || ''}
                onChange={(event) => onAssignDoctor(patient._id, event.target.value)}
              >
                <option value="">Select doctor</option>
                {doctors.map((doctor) => (
                  <option value={doctor._id} key={doctor._id}>
                    {doctor.name}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  </section>
);

const AuditLogsSection = ({
  logs,
  logsLoading,
  auditStats,
  roleFilter,
  actionFilter,
  setRoleFilter,
  setActionFilter
}) => (
  <section className="admin-section audit-section">
    <div className="admin-stats-grid audit-stats">
      <StatCard icon={ShieldCheck} tone="blue" label="Total Actions Today" value={auditStats.actionsToday} highlight />
      <StatCard icon={Users} tone="green" label="Total Logins Today" value={auditStats.loginsToday} />
      <StatCard icon={FileText} tone="purple" label="Consultations Added" value={auditStats.consultationsAdded} />
    </div>

    <div className="admin-content-card">
      <div className="admin-section-header">
        <div>
          <h2>Audit Logs</h2>
          <p>Important system actions across doctors, patients, and admins.</p>
        </div>
        <ShieldCheck size={24} />
      </div>

      <div className="audit-filters">
        <div>
          <ListFilter size={16} />
          <span>Filters</span>
        </div>
        <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
          <option value="">All roles</option>
          <option value="doctor">Doctor</option>
          <option value="patient">Patient</option>
          <option value="admin">Admin</option>
        </select>
        <select value={actionFilter} onChange={(event) => setActionFilter(event.target.value)}>
          <option value="">All actions</option>
          <option value="LOGIN">LOGIN</option>
          <option value="VIEW_PATIENT">VIEW_PATIENT</option>
          <option value="ADD_CONSULTATION">ADD_CONSULTATION</option>
          <option value="UPDATE_PROFILE">UPDATE_PROFILE</option>
        </select>
      </div>

      {logsLoading ? (
        <div className="admin-empty-state">Loading audit logs...</div>
      ) : logs.length === 0 ? (
        <div className="admin-empty-state">No audit logs found.</div>
      ) : (
        <div className="audit-table">
          <div className="audit-row audit-head">
            <span>User</span>
            <span>Role</span>
            <span>Action</span>
            <span>Target</span>
            <span>Time</span>
          </div>
          {logs.map((log) => (
            <div className={`audit-row important-${log.action}`} key={log._id}>
              <div className="audit-user">
                <strong>{log.user?.name || log.user?._id || 'Unknown user'}</strong>
                <small>{log.user?.email || 'No email'}</small>
              </div>
              <span className={`role-pill role-${log.role}`}>{log.role}</span>
              <span className="action-pill">{log.action}</span>
              <span>{log.targetName || log.targetId || 'System'}</span>
              <span>{getTimeAgo(log.timestamp)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  </section>
);

const StatCard = ({ icon: Icon, tone, label, value, highlight = false }) => (
  <div className={`admin-stat-card ${highlight ? 'highlight-card' : ''}`}>
    <Icon className={`admin-stat-icon icon-${tone}`} />
    <div>
      <h3>{label}</h3>
      <p>{value}</p>
    </div>
  </div>
);

export default AdminDashboard;
