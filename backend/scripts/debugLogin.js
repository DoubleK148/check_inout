const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

const debugLogin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/attendance_system');
    console.log('✅ Connected to MongoDB');

    const email = 'admin@123';
    const password = 'admin123';

    console.log('🔍 Debugging login for:', email);

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });
    console.log('👤 User found:', user ? 'YES' : 'NO');
    
    if (user) {
      console.log('📧 User email:', user.email);
      console.log('🔑 User password (hashed):', user.password);
      console.log('✅ User isActive:', user.isActive);
      console.log('👤 User role:', user.role);
      
      // Test password comparison
      const isPasswordValid = await user.comparePassword(password);
      console.log('🔐 Password valid:', isPasswordValid);
      
      if (!isPasswordValid) {
        console.log('❌ Password does not match!');
        console.log('💡 Try creating a new admin user with known password');
      }
    } else {
      console.log('❌ User not found!');
      console.log('💡 Available users:');
      const allUsers = await User.find({}, 'email role isActive');
      allUsers.forEach(u => console.log(`  - ${u.email} (${u.role}, active: ${u.isActive})`));
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error debugging login:', error);
    process.exit(1);
  }
};

debugLogin();

