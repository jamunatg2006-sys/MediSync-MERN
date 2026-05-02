const Patient = require('../models/Patient');
const Consultation = require('../models/Consultation');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

// Get all patients assigned to this doctor
const getAssignedPatients = async (req, res) => {
  try {
    const patients = await Patient.find({ assignedDoctorId: req.user.id })
      .populate('userId', 'name email')
      .sort({ healthScore: 1, riskLevel: -1 }); // Critical patients first

    // Log the action
    await AuditLog.create({
      userId: req.user.id,
      userRole: req.user.role,
      userEmail: req.user.email,
      action: 'VIEW_ASSIGNED_PATIENTS',
      details: { count: patients.length }
    });

    res.json({ 
      success: true, 
      data: patients 
    });
  } catch (error) {
    console.error('Error in getAssignedPatients:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// Get single patient with full details
const getPatientDetails = async (req, res) => {
  try {
    const { patientId } = req.params;
    
    const patient = await Patient.findOne({ 
      _id: patientId, 
      assignedDoctorId: req.user.id 
    }).populate('userId', 'name email');

    if (!patient) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied or patient not found' 
      });
    }

    // Get consultation history
    const consultations = await Consultation.find({ patientId })
      .sort({ createdAt: -1 })
      .limit(10);

    // Log the action
    await AuditLog.create({
      userId: req.user.id,
      userRole: req.user.role,
      userEmail: req.user.email,
      action: 'VIEW_PATIENT_DETAILS',
      targetId: patientId,
      details: { patientName: patient.userId?.name }
    });

    res.json({ 
      success: true, 
      data: {
        ...patient.toObject(),
        consultations
      }
    });
  } catch (error) {
    console.error('Error in getPatientDetails:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// Add new consultation
const addConsultation = async (req, res) => {
  try {
    const { patientId, symptoms, diagnosis, prescription, notes } = req.body;
    
    // Verify doctor has access to this patient
    const patient = await Patient.findOne({ 
      _id: patientId, 
      assignedDoctorId: req.user.id 
    });

    if (!patient) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied' 
      });
    }

    // Create consultation
    const consultation = new Consultation({
      patientId,
      doctorId: req.user.id,
      symptoms,
      diagnosis,
      prescription,
      notes,
      createdAt: new Date()
    });

    await consultation.save();

    // Update patient's health score based on new symptoms
    // Simple algorithm: more symptoms = lower score
    let healthScore = patient.healthScore || 80;
    if (symptoms && symptoms.length > 0) {
      healthScore = Math.max(40, healthScore - (symptoms.length * 5));
    }
    
    // Update risk level based on health score
    let riskLevel = 'LOW';
    if (healthScore < 50) riskLevel = 'HIGH';
    else if (healthScore < 70) riskLevel = 'MEDIUM';
    
    await Patient.findByIdAndUpdate(patientId, {
      healthScore,
      riskLevel,
      updatedAt: new Date()
    });

    // Log the action
    await AuditLog.create({
      userId: req.user.id,
      userRole: req.user.role,
      userEmail: req.user.email,
      action: 'ADD_CONSULTATION',
      targetId: consultation._id,
      details: { patientId, diagnosis }
    });

    res.json({ 
      success: true, 
      data: consultation,
      healthScore,
      riskLevel
    });
  } catch (error) {
    console.error('Error in addConsultation:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// Get doctor's analytics
const getAnalytics = async (req, res) => {
  try {
    const patients = await Patient.find({ assignedDoctorId: req.user.id });
    const consultations = await Consultation.find({ doctorId: req.user.id });
    
    // Calculate stats
    const totalPatients = patients.length;
    const highRisk = patients.filter(p => p.riskLevel === 'HIGH').length;
    const mediumRisk = patients.filter(p => p.riskLevel === 'MEDIUM').length;
    const lowRisk = patients.filter(p => p.riskLevel === 'LOW').length;
    
    const totalConsultations = consultations.length;
    const avgHealthScore = patients.reduce((sum, p) => sum + (p.healthScore || 80), 0) / totalPatients || 0;
    
    // Daily trend (last 7 days)
    const today = new Date();
    const dailyTrend = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const count = consultations.filter(c => 
        new Date(c.createdAt).toDateString() === date.toDateString()
      ).length;
      dailyTrend.push({
        date: date.toLocaleDateString(),
        count
      });
    }

    res.json({ 
      success: true, 
      data: {
        totalPatients,
        highRisk,
        mediumRisk,
        lowRisk,
        totalConsultations,
        avgHealthScore,
        dailyTrend
      }
    });
  } catch (error) {
    console.error('Error in getAnalytics:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

module.exports = {
  getAssignedPatients,
  getPatientDetails,
  addConsultation,
  getAnalytics
};