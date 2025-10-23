const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const Attendance = require('../models/Attendance');
const Project = require('../models/Project');
const User = require('../models/User');

async function checkDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/solarev_checkinout');
    console.log('Connected to MongoDB');

    // Check users
    const users = await User.find();
    console.log(`\n=== Users (${users.length}) ===`);
    users.forEach(user => {
      console.log(`- ${user.email} (${user.role}) - ${user.fullName}`);
    });

    // Check projects
    const projects = await Project.find();
    console.log(`\n=== Projects (${projects.length}) ===`);
    projects.forEach(project => {
      console.log(`- ${project.projectName} (${project.projectId}) - Status: ${project.status}`);
    });

    // Check attendances
    const attendances = await Attendance.find();
    console.log(`\n=== Attendances (${attendances.length}) ===`);
    attendances.forEach(attendance => {
      console.log(`- User: ${attendance.userId}, Project: ${attendance.projectId}, Date: ${attendance.date}`);
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

checkDatabase();
