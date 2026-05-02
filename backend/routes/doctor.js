const express = require('express');
const { verifyToken, authorizeRoles } = require('../middleware/auth');
const Patient = require('../models/Patient');
const Consultation = require('../models/Consultation');
const User = require('../models/User');
const router = express.Router();

router.use(verifyToken);
router.use(authorizeRoles('doctor'));

// Simple function to ensure patients exist
const ensurePatientsExist = async (doctorId) => {
  const count = await Patient.countDocuments({ assignedDoctorId: doctorId });
  
  if (count > 0) return;
  
  console.log('Creating sample patients for doctor:', doctorId);
  
  const samplePatients = [
    { name: 'John Doe', age: 58, risk: 'HIGH', score: 45 },
    { name: 'Jane Smith', age: 42, risk: 'MEDIUM', score: 65 },
    { name: 'Robert Johnson', age: 35, risk: 'LOW', score: 85 }
  ];
  
  for (const p of samplePatients) {
    // Create patient
    const patient = new Patient({
      userId: doctorId, // temporary, will be fixed
      assignedDoctorId: doctorId,
      name: p.name,
      age: p.age,
      riskLevel: p.risk,
      healthScore: p.score,
      consultations: []
    });
    await patient.save();
    console.log('Created patient:', p.name);
  }
};

// Get all patients for this doctor
router.get('/patients', async (req, res) => {
  try {
    console.log('Doctor ID:', req.user.id);
    
    // Ensure patients exist
    await ensurePatientsExist(req.user.id);
    
    // Get patients
    const patients = await Patient.find({ assignedDoctorId: req.user.id });
    
    console.log('Found patients:', patients.length);
    
    res.json({ success: true, data: patients });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get single patient
router.get('/patient/:id', async (req, res) => {
  try {
    const patient = await Patient.findOne({ 
      _id: req.params.id, 
      assignedDoctorId: req.user.id 
    });
    
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }
    
    res.json({ success: true, data: patient });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Add consultation
router.post('/consultation', async (req, res) => {
  try {
    const { patientId, symptoms, notes, tests } = req.body;
    
    const patient = await Patient.findOne({ 
      _id: patientId, 
      assignedDoctorId: req.user.id 
    });
    
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }
    
    // Simple AI analysis
    const symptomText = symptoms.join(' ').toLowerCase();
    let riskLevel = patient.riskLevel;
    let healthScore = patient.healthScore;
    let explanation = [];
    
    if (symptomText.includes('chest pain')) {
      riskLevel = 'HIGH';
      healthScore = Math.max(healthScore - 15, 0);
      explanation.push('Chest pain detected - cardiac risk elevated');
    } else if (symptomText.includes('fever') && symptomText.includes('cough')) {
      riskLevel = 'MEDIUM';
      healthScore = Math.max(healthScore - 10, 0);
      explanation.push('Fever with cough - possible respiratory infection');
    } else {
      explanation.push('No significant risk detected');
    }
    
    const consultation = {
      symptoms,
      notes: notes || '',
      tests: tests || [],
      riskLevel,
      healthScore,
      explanation,
      createdAt: new Date()
    };
    
    patient.consultations.push(consultation);
    patient.healthScore = healthScore;
    patient.riskLevel = riskLevel;
    await patient.save();
    
    res.json({ success: true, data: consultation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;