const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

async function createManager() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/attendance_system', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('✅ Connected to MongoDB');

    // Check if manager already exists
    const existingManager = await User.findOne({ 
      $or: [
        { email: 'manager@solarev.com' },
        { employeeId: 'MGR001' }
      ]
    });

    if (existingManager) {
      console.log('⚠️  Manager already exists:', existingManager.email);
      console.log('   Employee ID:', existingManager.employeeId);
      console.log('   Role:', existingManager.role);
      return;
    }

    // Create manager user
    const managerData = {
      email: 'manager@solarev.com',
      password: 'manager123',
      fullName: 'Nguyễn Văn Quản Lý',
      position: 'Quản Lý Dự Án',
      department: 'management',
      role: 'manager',
      employeeId: 'MGR001',
      phoneNumber: '0901234567',
      isActive: true
    };

    const manager = new User(managerData);
    await manager.save();

    console.log('✅ Manager created successfully!');
    console.log('   Email:', manager.email);
    console.log('   Password: manager123');
    console.log('   Employee ID:', manager.employeeId);
    console.log('   Role:', manager.role);
    console.log('   Department:', manager.department);

  } catch (error) {
    console.error('❌ Error creating manager:', error);
  } finally {
    await mongoose.disconnect();
    console.log('📡 Disconnected from MongoDB');
  }
}

// Run the script
createManager();





