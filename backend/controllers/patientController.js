const Patient = require('../models/Patient');
const User = require('../models/User');
const { analyzeSymptoms } = require('../utils/aiAnalyzer');
const { logAction } = require('../middleware/audit');

const assignDefaultDoctor = async (patient) => {
  if (patient.assignedDoctorId) {
    return patient;
  }

  const doctor = await User.findOne({ role: 'doctor' }).sort({ createdAt: 1 });
  if (doctor) {
    patient.assignedDoctorId = doctor._id;
  }

  return patient;
};

const normalizeTestName = (value) => String(value || '').trim().toLowerCase();

const getPatientProfile = async (req, res) => {
  try {
    let patient = await Patient.findOne({ userId: req.user.id });

    if (!patient) {
      patient = new Patient({
        userId: req.user.id,
        name: req.user.name || 'Patient',
        age: 30,
        consultations: []
      });
      await assignDefaultDoctor(patient);
      await patient.save();
    } else if (!patient.assignedDoctorId) {
      await assignDefaultDoctor(patient);
      await patient.save();
    }

    res.json({ success: true, data: patient });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updatePatientProfile = async (req, res) => {
  try {
    const { name, age, gender, bloodGroup, allergies, medicalHistory, emergencyContact } = req.body;

    const patient = await Patient.findOne({ userId: req.user.id });
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    if (name) patient.name = name;
    if (age) patient.age = age;
    if (gender) patient.gender = gender;
    if (bloodGroup) patient.bloodGroup = bloodGroup;
    if (allergies) patient.allergies = allergies;
    if (medicalHistory) patient.medicalHistory = medicalHistory;
    if (emergencyContact) patient.emergencyContact = emergencyContact;

    patient.updatedAt = new Date();
    await patient.save();
    await logAction(req.user, 'UPDATE_PROFILE', patient._id, req);

    res.json({
      success: true,
      data: patient,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const addConsultation = async (req, res) => {
  try {
    const { symptoms, notes, tests } = req.body;
    const normalizedSymptoms = Array.isArray(symptoms)
      ? symptoms.map((symptom) => String(symptom).trim()).filter(Boolean)
      : [];

    if (normalizedSymptoms.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Symptoms required'
      });
    }

    const patient = await Patient.findOne({ userId: req.user.id });
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    const analysis = analyzeSymptoms(normalizedSymptoms, patient.age || 30, patient.medicalHistory || []);
    const createdAt = new Date();

    const newConsultation = {
      symptoms: normalizedSymptoms,
      notes: notes || '',
      tests: (tests || [])
        .filter((test) => test && test.testName)
        .map((test) => ({
          testName: String(test.testName).trim(),
          result: test.result || '',
          date: test.date ? new Date(test.date) : createdAt
        })),
      riskLevel: analysis.riskLevel,
      healthScore: analysis.healthScore,
      explanation: analysis.explanation,
      createdAt
    };

    patient.consultations.push(newConsultation);
    patient.healthScore = analysis.healthScore;
    patient.riskLevel = analysis.riskLevel;
    patient.lastAIAnalysis = {
      ...analysis,
      analyzedAt: createdAt
    };
    patient.updatedAt = createdAt;

    await patient.save();
    await logAction(req.user, 'ADD_CONSULTATION', patient._id, req);

    res.json({
      success: true,
      data: newConsultation,
      analysis
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const getAIAnalysis = async (req, res) => {
  try {
    const patient = await Patient.findOne({ userId: req.user.id });
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    const latestConsultation = [...(patient.consultations || [])]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];

    const data = patient.lastAIAnalysis || (latestConsultation ? {
      riskLevel: latestConsultation.riskLevel,
      healthScore: latestConsultation.healthScore,
      explanation: latestConsultation.explanation,
      analyzedAt: latestConsultation.createdAt
    } : {
      riskLevel: patient.riskLevel,
      healthScore: patient.healthScore,
      explanation: ['No AI analysis is available yet. Add a consultation to generate clinical insights.'],
      analyzedAt: patient.updatedAt
    });

    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const checkDuplicateTest = async (req, res) => {
  try {
    const { testName } = req.body;
    const normalizedName = normalizeTestName(testName);

    if (!normalizedName) {
      return res.status(400).json({
        success: false,
        message: 'Test name required'
      });
    }

    const patient = await Patient.findOne({ userId: req.user.id });
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    const matches = [];
    patient.consultations?.forEach((consultation) => {
      consultation.tests?.forEach((test) => {
        if (normalizeTestName(test.testName) === normalizedName) {
          matches.push({
            testName: test.testName,
            date: test.date || consultation.createdAt
          });
        }
      });
    });

    matches.sort((a, b) => new Date(b.date) - new Date(a.date));
    const lastMatch = matches[0];

    if (!lastMatch) {
      return res.json({ success: true, isDuplicate: false });
    }

    const daysAgo = Math.max(
      0,
      Math.floor((Date.now() - new Date(lastMatch.date).getTime()) / (1000 * 60 * 60 * 24))
    );

    res.json({
      success: true,
      isDuplicate: true,
      testName: lastMatch.testName,
      lastDoneAt: lastMatch.date,
      daysAgo,
      message: `${lastMatch.testName} was already done ${daysAgo === 0 ? 'today' : `${daysAgo} day${daysAgo === 1 ? '' : 's'} ago`}`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getPatientProfile,
  updatePatientProfile,
  addConsultation,
  getAIAnalysis,
  checkDuplicateTest
};
