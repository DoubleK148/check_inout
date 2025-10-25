const { sendEmail, sendBulkEmails } = require('../config/email');

class EmailService {
  // Send welcome email to new user
  static async sendWelcomeEmail(userData) {
    try {
      const result = await sendEmail(userData.email, 'welcome', userData);
      
      if (result.success) {
        console.log(`Welcome email sent to ${userData.email}`);
        return { success: true, message: 'Welcome email sent successfully' };
      } else {
        console.error(`Failed to send welcome email to ${userData.email}:`, result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error('Error in sendWelcomeEmail:', error);
      return { success: false, error: error.message };
    }
  }

  // Send password reset email
  static async sendPasswordResetEmail(userData, resetToken) {
    try {
      const result = await sendEmail(userData.email, 'passwordReset', { ...userData, resetToken });
      
      if (result.success) {
        console.log(`Password reset email sent to ${userData.email}`);
        return { success: true, message: 'Password reset email sent successfully' };
      } else {
        console.error(`Failed to send password reset email to ${userData.email}:`, result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error('Error in sendPasswordResetEmail:', error);
      return { success: false, error: error.message };
    }
  }

  // Send attendance reminder
  static async sendAttendanceReminder(userData, attendanceData) {
    try {
      const result = await sendEmail(userData.email, 'attendanceReminder', { ...userData, ...attendanceData });
      
      if (result.success) {
        console.log(`Attendance reminder sent to ${userData.email}`);
        return { success: true, message: 'Attendance reminder sent successfully' };
      } else {
        console.error(`Failed to send attendance reminder to ${userData.email}:`, result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error('Error in sendAttendanceReminder:', error);
      return { success: false, error: error.message };
    }
  }

  // Send bulk welcome emails
  static async sendBulkWelcomeEmails(usersData) {
    try {
      const results = await sendBulkEmails(usersData, 'welcome', {});
      
      const successCount = results.filter(r => r.success).length;
      const failureCount = results.filter(r => !r.success).length;
      
      console.log(`Bulk welcome emails: ${successCount} sent, ${failureCount} failed`);
      
      return {
        success: true,
        message: `Bulk emails sent: ${successCount} success, ${failureCount} failed`,
        results: results
      };
    } catch (error) {
      console.error('Error in sendBulkWelcomeEmails:', error);
      return { success: false, error: error.message };
    }
  }

  // Send daily attendance reminders
  static async sendDailyAttendanceReminders(usersWithAttendance) {
    try {
      const results = await sendBulkEmails(usersWithAttendance, 'attendanceReminder', {});
      
      const successCount = results.filter(r => r.success).length;
      const failureCount = results.filter(r => !r.success).length;
      
      console.log(`Daily attendance reminders: ${successCount} sent, ${failureCount} failed`);
      
      return {
        success: true,
        message: `Daily reminders sent: ${successCount} success, ${failureCount} failed`,
        results: results
      };
    } catch (error) {
      console.error('Error in sendDailyAttendanceReminders:', error);
      return { success: false, error: error.message };
    }
  }
}

module.exports = EmailService;






