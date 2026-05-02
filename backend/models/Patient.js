const mongoose = require('mongoose');

const PatientSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  assignedDoctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  name: String,
  age: Number,
  gender: String,
  bloodGroup: String,
  medicalHistory: [String],
  allergies: [String],
  consultations: [{
    symptoms: [String],
    notes: String,
    tests: [{
      testName: String,
      date: Date,
      result: String
    }],
    riskLevel: String,
    healthScore: Number,
    explanation: [String],
    createdAt: { type: Date, default: Date.now }
  }],
  lastAIAnalysis: {
    riskLevel: String,
    healthScore: Number,
    explanation: [String],
    analyzedAt: Date
  },
  healthScore: { type: Number, default: 80 },
  riskLevel: { type: String, default: 'LOW' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  // Add to your Patient schema
emergencyContact: {
  name: { type: String, default: '' },
  phone: { type: String, default: '' },
  relation: { type: String, default: '' }
}
});


module.exports = mongoose.model('Patient', PatientSchema);
