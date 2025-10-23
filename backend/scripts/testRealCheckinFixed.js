const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const Attendance = require('../models/Attendance');
const Project = require('../models/Project');
const User = require('../models/User');

async function testRealCheckinFixed() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/attendance_system');
    console.log('Connected to MongoDB');

    // Get real user and project
    const user = await User.findOne();
    const project = await Project.findOne();
    
    if (!user || !project) {
      console.log('❌ No user or project found');
      return;
    }
    
    console.log('User:', user.email);
    console.log('Project:', project.projectName);

    // Test data similar to what frontend sends
    const testData = {
      userId: user._id,
      projectId: project._id,
      date: new Date(),
      checkinTime: new Date(),
      checkinLocation: {
        coordinates: {
          lat: 10.86591317884555,
          lng: 106.7279360089558
        },
        address: "Lat: 10.865913, Lng: 106.727936",
        accuracy: 111
      },
      checkinPhoto: "https://res.cloudinary.com/dbadsihlh/image/upload/v1760848802/attendance/68f382c19528d9b3b5964aa0/2025-10-19/checkin/bwhgptmxuf6ywnxas4sh.jpg",
      workStatus: "in_progress",
      isLateCheckin: true,
      isEarlyCheckout: false,
      isWithinRadius: {
        checkin: true
      },
      deviceInfo: {
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36 Edg/141.0.0.0",
        platform: "Win32",
        browser: "Web Browser"
      },
      status: "checked_in"
    };

    console.log('\n=== Testing with real data ===');
    
    try {
      const attendance = new Attendance(testData);
      console.log('✅ Attendance object created');
      
      await attendance.save();
      console.log('✅ Attendance saved successfully:', attendance._id);
      
      // Clean up
      await Attendance.deleteOne({ _id: attendance._id });
      console.log('✅ Test data cleaned up');
      
    } catch (error) {
      console.error('❌ Error saving attendance:', error.message);
      console.error('Error code:', error.code);
      console.error('Error name:', error.name);
      console.error('Full error:', error);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

testRealCheckinFixed();
