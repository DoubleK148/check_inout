const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const Attendance = require('../models/Attendance');
const User = require('../models/User');

async function testResetNow() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/attendance_system');
    console.log('Connected to MongoDB');

    const user = await User.findOne();
    if (!user) {
      console.log('❌ No user found');
      return;
    }

    console.log('User:', user.email);

    // Check current status
    const today = new Date();
    console.log('\n=== Current Status ===');
    console.log('Today:', today.toISOString().split('T')[0]);
    
    const todayAttendance = await Attendance.hasCheckedInToday(user._id, today);
    console.log('Has checked in today:', !!todayAttendance);
    
    if (todayAttendance) {
      console.log('Status:', todayAttendance.status);
      console.log('Check-in time:', todayAttendance.checkinTime);
      if (todayAttendance.checkoutTime) {
        console.log('Check-out time:', todayAttendance.checkoutTime);
      }
    }

    // Test with different dates
    console.log('\n=== Testing Different Dates ===');
    
    // Test tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    console.log('Tomorrow:', tomorrow.toISOString().split('T')[0]);
    const tomorrowAttendance = await Attendance.hasCheckedInToday(user._id, tomorrow);
    console.log('Can check-in tomorrow:', !tomorrowAttendance);

    // Test with a specific time (simulate next day)
    const nextDay = new Date();
    nextDay.setDate(nextDay.getDate() + 1);
    nextDay.setHours(8, 0, 0, 0); // 8:00 AM next day
    console.log('\nSimulating next day at 8:00 AM:', nextDay.toISOString());
    const nextDayAttendance = await Attendance.hasCheckedInToday(user._id, nextDay);
    console.log('Can check-in next day at 8:00 AM:', !nextDayAttendance);

    // Show all attendances
    console.log('\n=== All Attendances ===');
    const allAttendances = await Attendance.find({ userId: user._id })
      .populate('projectId', 'projectName projectId')
      .sort({ date: -1 });
    
    allAttendances.forEach(attendance => {
      console.log(`- ${attendance.date.toISOString().split('T')[0]}: ${attendance.status} (${attendance.projectId?.projectName})`);
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

testResetNow();
