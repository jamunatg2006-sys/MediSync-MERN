const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('../models/User');
const Patient = require('../models/Patient');
const AuditLog = require('../models/AuditLog');
const Consultation = require('../models/Consultation');

async function setupDatabase() {
  try {
    // Connect to MongoDB
    const mongoURI = process.env.MONGODB_URI || 'mongodb+srv://backend:JeA4c1Ubtxb8pmER@backend.hopvuly.mongodb.net/medicsync';
    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Patient.deleteMany({});
    await AuditLog.deleteMany({});
    await Consultation.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create Admin User
    const admin = new User({
      name: 'Admin User',
      email: 'admin@medisync.com',
      password: 'admin123',
      role: 'admin'
    });
    await admin.save();
    console.log('✅ Admin created:', admin.email);

    // Create Doctor User 1
    const doctor1 = new User({
      name: 'Dr. Sarah Smith',
      email: 'doctor@medisync.com',
      password: 'doctor123',
      role: 'doctor'
    });
    await doctor1.save();
    console.log('✅ Doctor created:', doctor1.email);

    // Create Doctor User 2
    const doctor2 = new User({
      name: 'Dr. Michael Chen',
      email: 'doctor2@medisync.com',
      password: 'doctor123',
      role: 'doctor'
    });
    await doctor2.save();
    console.log('✅ Doctor 2 created:', doctor2.email);

    // Create Patient User 1
    const patient1 = new User({
      name: 'John Doe',
      email: 'patient@medisync.com',
      password: 'patient123',
      role: 'patient'
    });
    await patient1.save();
    console.log('✅ Patient 1 created:', patient1.email);

    // Create Patient User 2
    const patient2 = new User({
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      password: 'patient123',
      role: 'patient'
    });
    await patient2.save();
    console.log('✅ Patient 2 created:', patient2.email);

    // Create Patient User 3
    const patient3 = new User({
      name: 'Robert Johnson',
      email: 'robert.johnson@example.com',
      password: 'patient123',
      role: 'patient'
    });
    await patient3.save();
    console.log('✅ Patient 3 created:', patient3.email);

    // Create Patient Profile for Patient 1 (assigned to Dr. Smith)
    const patientProfile1 = new Patient({
      userId: patient1._id,
      assignedDoctorId: doctor1._id,
      bloodGroup: 'A+',
      allergies: ['Penicillin', 'Peanuts'],
      conditions: ['Hypertension', 'Type 2 Diabetes'],
      medications: ['Metformin', 'Lisinopril'],
      emergencyContact: {
        name: 'Jane Doe',
        phone: '+1 234 567 8900',
        relation: 'Spouse'
      }
    });
    patientProfile1.updateHealthScore();
    await patientProfile1.save();
    console.log('✅ Patient profile created for:', patient1.name);

    // Create Patient Profile for Patient 2 (assigned to Dr. Smith)
    const patientProfile2 = new Patient({
      userId: patient2._id,
      assignedDoctorId: doctor1._id,
      bloodGroup: 'B+',
      allergies: ['Sulfa drugs'],
      conditions: ['Asthma', 'Allergic Rhinitis'],
      medications: ['Albuterol', 'Cetirizine'],
      emergencyContact: {
        name: 'Mark Smith',
        phone: '+1 234 567 8901',
        relation: 'Brother'
      }
    });
    patientProfile2.updateHealthScore();
    await patientProfile2.save();
    console.log('✅ Patient profile created for:', patient2.name);

    // Create Patient Profile for Patient 3 (assigned to Dr. Chen)
    const patientProfile3 = new Patient({
      userId: patient3._id,
      assignedDoctorId: doctor2._id,
      bloodGroup: 'O+',
      allergies: ['Latex', 'Codeine'],
      conditions: ['High Cholesterol', 'Arthritis'],
      medications: ['Atorvastatin', 'Ibuprofen'],
      emergencyContact: {
        name: 'Mary Johnson',
        phone: '+1 234 567 8902',
        relation: 'Wife'
      }
    });
    patientProfile3.updateHealthScore();
    await patientProfile3.save();
    console.log('✅ Patient profile created for:', patient3.name);

    // Display results
    const userCount = await User.countDocuments();
    const patientCount = await Patient.countDocuments();
    
    console.log('\n' + '='.repeat(50));
    console.log('🎉 DATABASE SETUP COMPLETE!');
    console.log('='.repeat(50));
    console.log('\n📋 TEST CREDENTIALS:');
    console.log('-'.repeat(30));
    console.log('👑 ADMIN:');
    console.log('   Email: admin@medisync.com');
    console.log('   Password: admin123');
    console.log('\n👨‍⚕️ DOCTORS:');
    console.log('   Dr. Sarah Smith: doctor@medisync.com / doctor123');
    console.log('   Dr. Michael Chen: doctor2@medisync.com / doctor123');
    console.log('\n👤 PATIENTS:');
    console.log('   John Doe (Assigned to Dr. Smith): patient@medisync.com / patient123');
    console.log('   Jane Smith (Assigned to Dr. Smith): jane.smith@example.com / patient123');
    console.log('   Robert Johnson (Assigned to Dr. Chen): robert.johnson@example.com / patient123');
    console.log('\n📊 DATABASE INFO:');
    console.log(`   Database: medisync`);
    console.log(`   Users: ${userCount}`);
    console.log(`   Patients: ${patientCount}`);
    console.log('\n✅ You can now start the server with:');
    console.log('   npm run dev');
    console.log('='.repeat(50));

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Setup error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

setupDatabase();