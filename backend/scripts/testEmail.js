const EmailService = require('../services/emailService');
require('dotenv').config();

async function testEmailService() {
  try {
    console.log('🧪 Testing Email Service...\n');

    // Test 1: Welcome Email
    console.log('📧 Test 1: Sending welcome email...');
    const welcomeResult = await EmailService.sendWelcomeEmail({
      email: 'test@example.com', // Replace with your test email
      fullName: 'Nguyễn Văn Test',
      position: 'Nhân viên',
      department: 'IT',
      role: 'employee',
      employeeId: 'TEST001',
      password: 'password123'
    });
    
    console.log('Welcome email result:', welcomeResult);
    console.log('');

    // Test 2: Password Reset Email
    console.log('📧 Test 2: Sending password reset email...');
    const resetResult = await EmailService.sendPasswordResetEmail({
      email: 'test@example.com', // Replace with your test email
      fullName: 'Nguyễn Văn Test',
    }, '123456');
    
    console.log('Password reset email result:', resetResult);
    console.log('');

    // Test 3: Attendance Reminder
    console.log('📧 Test 3: Sending attendance reminder...');
    const reminderResult = await EmailService.sendAttendanceReminder({
      email: 'test@example.com', // Replace with your test email
      fullName: 'Nguyễn Văn Test',
    }, {
      status: 'checked_in',
      checkinTime: new Date(),
      projectName: 'Aval'
    });
    
    console.log('Attendance reminder result:', reminderResult);
    console.log('');

    console.log('✅ Email service test completed!');
    
  } catch (error) {
    console.error('❌ Error testing email service:', error);
  }
}

// Check if email configuration is set
function checkEmailConfig() {
  console.log('🔧 Checking email configuration...\n');
  
  const requiredEnvVars = ['EMAIL_USER', 'EMAIL_PASSWORD'];
  const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    console.log('❌ Missing environment variables:');
    missingVars.forEach(varName => {
      console.log(`   - ${varName}`);
    });
    console.log('\n📝 Please add these to your .env file:');
    console.log('EMAIL_SERVICE=gmail');
    console.log('EMAIL_USER=your_email@gmail.com');
    console.log('EMAIL_PASSWORD=your_app_password');
    console.log('\n💡 For Gmail, you need to use an App Password, not your regular password.');
    console.log('   Go to: Google Account > Security > 2-Step Verification > App passwords');
    return false;
  }
  
  console.log('✅ Email configuration looks good!');
  console.log(`📧 Email service: ${process.env.EMAIL_SERVICE || 'gmail'}`);
  console.log(`📧 Email user: ${process.env.EMAIL_USER}`);
  console.log('');
  return true;
}

// Main execution
async function main() {
  if (checkEmailConfig()) {
    await testEmailService();
  }
}

main();






