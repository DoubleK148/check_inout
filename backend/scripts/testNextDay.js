const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const Attendance = require('../models/Attendance');
const User = require('../models/User');

async function testNextDay() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/attendance_system');
    console.log('Connected to MongoDB');

    const user = await User.findOne();
    if (!user) {
      console.log('❌ No user found');
      return;
    }

    // Test with today
    const today = new Date();
    console.log('Today:', today.toISOString().split('T')[0]);
    
    const todayAttendance = await Attendance.hasCheckedInToday(user._id, today);
    console.log('Has checked in today:', !!todayAttendance);

    // Test with tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    console.log('Tomorrow:', tomorrow.toISOString().split('T')[0]);
    
    const tomorrowAttendance = await Attendance.hasCheckedInToday(user._id, tomorrow);
    console.log('Has checked in tomorrow:', !!tomorrowAttendance);

    // Test with yesterday
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    console.log('Yesterday:', yesterday.toISOString().split('T')[0]);
    
    const yesterdayAttendance = await Attendance.hasCheckedInToday(user._id, yesterday);
    console.log('Has checked in yesterday:', !!yesterdayAttendance);

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

testNextDay();
