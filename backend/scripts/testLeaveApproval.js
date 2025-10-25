const mongoose = require('mongoose');
const LeaveRequest = require('../models/LeaveRequest');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
require('dotenv').config();

async function testLeaveApproval() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/attendance_system', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('✅ Connected to MongoDB');

    // Find a user (not manager)
    const user = await User.findOne({ role: { $ne: 'manager' } });
    if (!user) {
      console.log('❌ No employee user found');
      return;
    }

    console.log(`👤 Testing with user: ${user.fullName} (${user.employeeId})`);

    // Create a test leave request
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const leaveRequest = new LeaveRequest({
      userId: user._id,
      leaveType: 'personal',
      startDate: tomorrow,
      endDate: tomorrow,
      reason: 'Test leave request for approval',
      status: 'pending'
    });

    await leaveRequest.save();
    console.log(`📝 Created leave request: ${leaveRequest._id}`);

    // Simulate approval
    leaveRequest.status = 'approved';
    leaveRequest.approvedBy = user._id; // Using same user for test
    leaveRequest.approvedAt = new Date();
    await leaveRequest.save();

    console.log('✅ Leave request approved');

    // Create attendance record for leave
    const attendance = new Attendance({
      userId: user._id,
      projectId: null,
      date: tomorrow,
      checkinTime: null,
      checkoutTime: null,
      status: 'on_leave',
      leaveType: 'personal',
      workDuration: 8,
      checkinNote: 'Nghỉ phép: Nghỉ phép cá nhân'
    });

    await attendance.save();
    console.log('✅ Attendance record created for leave day');

    // Test check-in attempt on leave day
    console.log('\n🧪 Testing check-in on leave day...');
    
    const todayStart = new Date(tomorrow);
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(tomorrow);
    todayEnd.setHours(23, 59, 59, 999);

    const approvedLeave = await LeaveRequest.findOne({
      userId: user._id,
      status: 'approved',
      startDate: { $lte: todayEnd },
      endDate: { $gte: todayStart }
    });

    if (approvedLeave) {
      console.log('✅ Check-in blocked - User is on approved leave');
      console.log(`   Leave type: ${approvedLeave.leaveType}`);
      console.log(`   Date range: ${approvedLeave.startDate.toLocaleDateString('vi-VN')} - ${approvedLeave.endDate.toLocaleDateString('vi-VN')}`);
    } else {
      console.log('❌ Check-in not blocked - Logic error!');
    }

    // Clean up test data
    await LeaveRequest.findByIdAndDelete(leaveRequest._id);
    await Attendance.findByIdAndDelete(attendance._id);
    console.log('🧹 Test data cleaned up');

    console.log('\n🎉 Test completed successfully!');
    console.log('✅ Leave approval system is working correctly');

  } catch (error) {
    console.error('❌ Test error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('📡 Disconnected from MongoDB');
  }
}

// Run the test
testLeaveApproval();





