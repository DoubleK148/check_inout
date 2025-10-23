const mongoose = require('mongoose');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const fixPassword = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/attendance_system');
    console.log('✅ Connected to MongoDB');

    const email = 'admin@123';
    const newPassword = 'admin123';

    console.log('🔧 Fixing password for:', email);

    // Find user
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      console.log('❌ User not found!');
      process.exit(1);
    }

    console.log('👤 User found:', user.email);
    console.log('🔑 Current password (raw):', user.password);

    // Hash the password properly
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    
    console.log('🔐 New hashed password:', hashedPassword);

    // Update user password
    user.password = hashedPassword;
    await user.save();

    console.log('✅ Password updated successfully!');
    console.log('📧 Email: admin@123');
    console.log('🔑 Password: admin123');
    
    // Test the new password
    const isPasswordValid = await user.comparePassword(newPassword);
    console.log('🧪 Password test result:', isPasswordValid ? 'SUCCESS' : 'FAILED');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error fixing password:', error);
    process.exit(1);
  }
};

fixPassword();
