const express = require('express');
const { verifyToken, authorizeRoles } = require('../middleware/auth');
const { logAction } = require('../middleware/audit');
const User = require('../models/User');
const Patient = require('../models/Patient');
const AuditLog = require('../models/AuditLog');
const Consultation = require('../models/Consultation');
const router = express.Router();

// Get all users (Admin only)
router.get('/users', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password');
    
    await logAction(req.user.id, req.user.role, req.user.email, 'VIEW_PATIENT', 'user', null, { count: users.length }, req);
    
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get all patients (Admin only)
router.get('/patients', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const patients = await Patient.find()
      .populate('userId', 'name email')
      .populate('assignedDoctorId', 'name email');
    
    res.json({ success: true, data: patients });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Assign doctor to patient (Admin only)
router.put('/assign-doctor', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const { patientId, doctorId } = req.body;
    
    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }
    
    const doctor = await User.findOne({ _id: doctorId, role: 'doctor' });
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }
    
    patient.assignedDoctorId = doctorId;
    await patient.save();
    
    await logAction(req.user.id, req.user.role, req.user.email, 'ASSIGN_DOCTOR', 'patient', patientId, { doctorId }, req);
    
    res.json({ success: true, data: patient });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get audit logs (Admin only)
router.get('/logs', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const { role, action } = req.query;
    const query = {};

    if (role) query.userRole = role;
    if (action) query.action = action;

    const logs = await AuditLog.find(query)
      .sort({ timestamp: -1 })
      .limit(200)
      .populate('userId', 'name email role');

    const targetIds = logs.map((log) => log.targetId).filter(Boolean);
    const targetPatients = await Patient.find({ _id: { $in: targetIds } })
      .populate('userId', 'name email')
      .select('name userId');
    const patientMap = new Map(targetPatients.map((patient) => [
      String(patient._id),
      patient.userId?.name || patient.name || String(patient._id)
    ]));

    const data = logs.map((log) => ({
      _id: log._id,
      user: log.userId ? {
        _id: log.userId._id,
        name: log.userId.name,
        email: log.userId.email
      } : null,
      role: log.userRole,
      action: log.action,
      targetId: log.targetId,
      targetName: log.targetId ? patientMap.get(String(log.targetId)) || String(log.targetId) : 'System',
      timestamp: log.timestamp
    }));

    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/audit-logs', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const { limit = 100, offset = 0, action, userId } = req.query;
    
    let query = {};
    if (action) query.action = action;
    if (userId) query.userId = userId;
    
    const logs = await AuditLog.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset))
      .populate('userId', 'name email');
    
    const total = await AuditLog.countDocuments(query);
    
    await logAction(req.user.id, req.user.role, req.user.email, 'VIEW_AUDIT_LOGS', 'audit_log', null, { count: logs.length }, req);
    
    res.json({ 
      success: true, 
      data: logs,
      pagination: { total, limit: parseInt(limit), offset: parseInt(offset) }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get dashboard stats (Admin only)
router.get('/stats', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalPatients = await Patient.countDocuments();
    const totalDoctors = await User.countDocuments({ role: 'doctor' });
    const totalConsultations = await Consultation.countDocuments();
    const recentLogs = await AuditLog.countDocuments({ 
      timestamp: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } 
    });
    
    res.json({ 
      success: true, 
      data: {
        totalUsers,
        totalPatients,
        totalDoctors,
        totalConsultations,
        recentLogs
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
