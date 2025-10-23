const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const EmailService = require('../services/emailService');
require('dotenv').config();

const sampleUsers = [
  {
    email: 'manager@company.com',
    password: 'manager123',
    fullName: 'Nguyễn Văn Manager',
    position: 'Quản lý dự án',
    department: 'management',
    role: 'manager',
    employeeId: 'MGR001',
    phoneNumber: '0123456789',
    isActive: true
  },
  {
    email: 'employee1@company.com',
    password: 'employee123',
    fullName: 'Trần Thị Employee',
    position: 'Nhân viên kỹ thuật',
    department: 'technical',
    role: 'employee',
    employeeId: 'EMP001',
    phoneNumber: '0987654321',
    isActive: true
  },
  {
    email: 'employee2@company.com',
    password: 'employee123',
    fullName: 'Lê Văn Worker',
    position: 'Nhân viên văn phòng',
    department: 'office',
    role: 'employee',
    employeeId: 'EMP002',
    phoneNumber: '0369852147',
    isActive: true
  }
];

async function createSampleUsers() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/attendance_system');
    console.log('Connected to MongoDB');

    console.log('👥 Creating sample users...\n');

    for (const userData of sampleUsers) {
      try {
        // Check if user already exists
        const existingUser = await User.findOne({
          $or: [{ email: userData.email }, { employeeId: userData.employeeId }]
        });

        if (existingUser) {
          console.log(`⚠️  User ${userData.email} already exists, skipping...`);
          continue;
        }

        // Hash password
        const saltRounds = 12;
        const hashedPassword = await bcrypt.hash(userData.password, saltRounds);

        // Create user
        const user = new User({
          ...userData,
          password: hashedPassword
        });

        await user.save();
        console.log(`✅ Created user: ${userData.fullName} (${userData.email})`);

        // Send welcome email
        try {
          const emailResult = await EmailService.sendWelcomeEmail({
            email: userData.email,
            fullName: userData.fullName,
            position: userData.position,
            department: userData.department,
            role: userData.role,
            employeeId: userData.employeeId,
            password: userData.password // Send plain password in email
          });

          if (emailResult.success) {
            console.log(`📧 Welcome email sent to ${userData.email}`);
          } else {
            console.log(`❌ Failed to send email to ${userData.email}: ${emailResult.error}`);
          }
        } catch (emailError) {
          console.log(`❌ Email error for ${userData.email}: ${emailError.message}`);
        }

        console.log('');

      } catch (error) {
        console.error(`❌ Error creating user ${userData.email}:`, error.message);
      }
    }

    console.log('🎉 Sample users creation completed!');
    
    // Show summary
    const totalUsers = await User.countDocuments();
    console.log(`\n📊 Total users in database: ${totalUsers}`);

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

createSampleUsers();
