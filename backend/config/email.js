const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
};

// Email templates
const emailTemplates = {
  welcome: (userData) => ({
    subject: 'Chào mừng bạn đến với hệ thống chấm công SolarEV',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(45deg, #2196F3, #21CBF3); color: white; padding: 20px; text-align: center;">
          <h1>Chào mừng đến với SolarEV!</h1>
        </div>
        <div style="padding: 20px; background: #f9f9f9;">
          <h2>Xin chào ${userData.fullName}!</h2>
          <p>Tài khoản của bạn đã được tạo thành công trong hệ thống chấm công SolarEV.</p>
          
          <div style="background: white; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h3>Thông tin đăng nhập:</h3>
            <p><strong>Email:</strong> ${userData.email}</p>
            <p><strong>Mật khẩu:</strong> ${userData.password}</p>
            <p><strong>Mã nhân viên:</strong> ${userData.employeeId}</p>
            <p><strong>Vai trò:</strong> ${userData.role === 'admin' ? 'Quản trị viên' : userData.role === 'manager' ? 'Quản lý' : 'Nhân viên'}</p>
          </div>
          
          <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h4>⚠️ Lưu ý quan trọng:</h4>
            <p>Vui lòng đổi mật khẩu ngay sau khi đăng nhập lần đầu để bảo mật tài khoản.</p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL}/login" 
               style="background: #2196F3; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">
              Đăng nhập ngay
            </a>
          </div>
        </div>
        <div style="background: #333; color: white; padding: 15px; text-align: center; font-size: 12px;">
          <p>© 2025 SolarEV - Hệ thống chấm công thông minh</p>
        </div>
      </div>
    `,
  }),

  passwordReset: (userData, resetToken) => ({
    subject: 'Đặt lại mật khẩu - SolarEV',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(45deg, #FF9800, #F57C00); color: white; padding: 20px; text-align: center;">
          <h1>Đặt lại mật khẩu</h1>
        </div>
        <div style="padding: 20px; background: #f9f9f9;">
          <h2>Xin chào ${userData.fullName}!</h2>
          <p>Bạn đã yêu cầu đặt lại mật khẩu cho tài khoản SolarEV.</p>
          
          <div style="background: white; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h3>Mã đặt lại mật khẩu:</h3>
            <div style="background: #f0f0f0; padding: 15px; border-radius: 8px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 2px;">
              ${resetToken}
            </div>
            <p style="color: #666; font-size: 14px; margin-top: 10px;">
              Mã này có hiệu lực trong 15 phút.
            </p>
          </div>
          
          <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h4>⚠️ Lưu ý bảo mật:</h4>
            <p>Không chia sẻ mã này với bất kỳ ai. Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.</p>
          </div>
        </div>
        <div style="background: #333; color: white; padding: 15px; text-align: center; font-size: 12px;">
          <p>© 2025 SolarEV - Hệ thống chấm công thông minh</p>
        </div>
      </div>
    `,
  }),

  attendanceReminder: (userData, attendanceData) => ({
    subject: 'Nhắc nhở chấm công - SolarEV',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(45deg, #4CAF50, #45a049); color: white; padding: 20px; text-align: center;">
          <h1>Nhắc nhở chấm công</h1>
        </div>
        <div style="padding: 20px; background: #f9f9f9;">
          <h2>Xin chào ${userData.fullName}!</h2>
          <p>Đây là lời nhắc nhở về việc chấm công hôm nay.</p>
          
          <div style="background: white; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h3>Thông tin chấm công:</h3>
            <p><strong>Ngày:</strong> ${new Date().toLocaleDateString('vi-VN')}</p>
            <p><strong>Trạng thái:</strong> ${attendanceData?.status === 'checked_in' ? 'Đã check-in' : 'Chưa check-in'}</p>
            ${attendanceData?.checkinTime ? `<p><strong>Giờ check-in:</strong> ${new Date(attendanceData.checkinTime).toLocaleTimeString('vi-VN')}</p>` : ''}
            ${attendanceData?.projectName ? `<p><strong>Công trình:</strong> ${attendanceData.projectName}</p>` : ''}
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL}/checkin" 
               style="background: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">
              Chấm công ngay
            </a>
          </div>
        </div>
        <div style="background: #333; color: white; padding: 15px; text-align: center; font-size: 12px;">
          <p>© 2025 SolarEV - Hệ thống chấm công thông minh</p>
        </div>
      </div>
    `,
  }),
};

// Send email function
const sendEmail = async (to, templateName, data) => {
  try {
    const transporter = createTransporter();
    const template = emailTemplates[templateName];
    
    if (!template) {
      throw new Error(`Email template '${templateName}' not found`);
    }

    const emailContent = template(data);

    const mailOptions = {
      from: `"SolarEV System" <${process.env.EMAIL_USER}>`,
      to: to,
      subject: emailContent.subject,
      html: emailContent.html,
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error: error.message };
  }
};

// Send bulk emails
const sendBulkEmails = async (recipients, templateName, data) => {
  const results = [];
  
  for (const recipient of recipients) {
    const result = await sendEmail(recipient.email, templateName, { ...data, ...recipient });
    results.push({ email: recipient.email, ...result });
  }
  
  return results;
};

module.exports = {
  sendEmail,
  sendBulkEmails,
  emailTemplates,
};
