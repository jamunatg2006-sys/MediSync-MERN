const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Import models
const User = require('../models/User');
const Patient = require('../models/Patient');

async function setupDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/medisync');
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Patient.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Hash password function
    const hashPassword = async (password) => {
      return await bcrypt.hash(password, 10);
    };

    // Create Admin
    const admin = new User({
      name: 'Admin User',
      email: 'admin@medisync.com',
      password: await hashPassword('admin123'),
      role: 'admin'
    });
    await admin.save();
    console.log('✅ Admin created: admin@medisync.com');

    // Create Doctor
    const doctor = new User({
      name: 'Dr. Sarah Smith',
      email: 'doctor@medisync.com',
      password: await hashPassword('doctor123'),
      role: 'doctor'
    });
    await doctor.save();
    console.log('✅ Doctor created: doctor@medisync.com');

    // Create Patient User
    const patientUser = new User({
      name: 'John Doe',
      email: 'patient@medisync.com',
      password: await hashPassword('patient123'),
      role: 'patient'
    });
    await patientUser.save();
    console.log('✅ Patient user created: patient@medisync.com');

    // Create Patient Profile
    const patient = new Patient({
      userId: patientUser._id,
      assignedDoctorId: doctor._id,
      name: 'John Doe',
      age: 45,
      gender: 'Male',
      bloodGroup: 'A+',
      medicalHistory: ['Hypertension'],
      allergies: ['Penicillin'],
      consultations: [],
      healthScore: 75,
      riskLevel: 'MEDIUM'
    });
    await patient.save();
    console.log('✅ Patient profile created for John Doe');

    console.log('\n' + '='.repeat(50));
    console.log('🎉 DATABASE SETUP COMPLETE!');
    console.log('='.repeat(50));
    console.log('\n📋 TEST CREDENTIALS:');
    console.log('-'.repeat(30));
    console.log('👑 ADMIN:');
    console.log('   Email: admin@medisync.com');
    console.log('   Password: admin123');
    console.log('\n👨‍⚕️ DOCTOR:');
    console.log('   Email: doctor@medisync.com');
    console.log('   Password: doctor123');
    console.log('\n👤 PATIENT:');
    console.log('   Email: patient@medisync.com');
    console.log('   Password: patient123');
    console.log('\n' + '='.repeat(50));
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Setup error:', error.message);
    process.exit(1);
  }
}

setupDatabase();