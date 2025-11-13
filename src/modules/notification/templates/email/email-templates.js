/**
 * Email templates for various notifications
 */

/**
 * Welcome email template
 * @param {Object} data - User data
 * @returns {Object} Email template
 */
export const welcomeEmailTemplate = (data) => {
  const { fullName, email } = data;
  
  return {
    subject: 'Welcome to D-Ride!',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to D-Ride</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4CAF50; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .footer { text-align: center; padding: 20px; color: #666; }
          .button { display: inline-block; padding: 12px 24px; background: #4CAF50; color: white; text-decoration: none; border-radius: 4px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to D-Ride!</h1>
          </div>
          <div class="content">
            <p>Hi ${fullName},</p>
            <p>Thank you for joining D-Ride! We're excited to have you on board.</p>
            <p>D-Ride is your trusted delivery platform connecting you with reliable drivers for all your delivery needs.</p>
            <p>With D-Ride, you can:</p>
            <ul>
              <li>Send packages quickly and safely</li>
              <li>Track your deliveries in real-time</li>
              <li>Choose from multiple payment options</li>
              <li>Rate and review your experience</li>
            </ul>
            <p>If you have any questions, feel free to contact our support team.</p>
            <p style="text-align: center; margin: 30px 0;">
              <a href="#" class="button">Get Started</a>
            </p>
          </div>
          <div class="footer">
            <p>Best regards,<br>The D-Ride Team</p>
            <p><small>This email was sent to ${email}</small></p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      Welcome to D-Ride!
      
      Hi ${fullName},
      
      Thank you for joining D-Ride! We're excited to have you on board.
      
      D-Ride is your trusted delivery platform connecting you with reliable drivers for all your delivery needs.
      
      With D-Ride, you can:
      - Send packages quickly and safely
      - Track your deliveries in real-time
      - Choose from multiple payment options
      - Rate and review your experience
      
      If you have any questions, feel free to contact our support team.
      
      Best regards,
      The D-Ride Team
      
      This email was sent to ${email}
    `,
  };
};

/**
 * KYC approved email template
 * @param {Object} data - Driver data
 * @returns {Object} Email template
 */
export const kycApprovedEmailTemplate = (data) => {
  const { fullName, email } = data;
  
  return {
    subject: 'Your KYC has been Approved!',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>KYC Approved</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4CAF50; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .footer { text-align: center; padding: 20px; color: #666; }
          .button { display: inline-block; padding: 12px 24px; background: #4CAF50; color: white; text-decoration: none; border-radius: 4px; }
          .success-icon { font-size: 48px; color: #4CAF50; text-align: center; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Verification Complete!</h1>
          </div>
          <div class="content">
            <div class="success-icon">✓</div>
            <p>Hi ${fullName},</p>
            <p>Congratulations! Your KYC verification has been <strong>approved</strong>.</p>
            <p>You can now start accepting delivery orders and earn money with D-Ride.</p>
            <p>Make sure to:</p>
            <ul>
              <li>Keep your app updated to receive order notifications</li>
              <li>Maintain a high rating by providing excellent service</li>
              <li>Follow all safety guidelines when making deliveries</li>
            </ul>
            <p style="text-align: center; margin: 30px 0;">
              <a href="#" class="button">Start Earning</a>
            </p>
          </div>
          <div class="footer">
            <p>Best regards,<br>The D-Ride Team</p>
            <p><small>This email was sent to ${email}</small></p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      KYC Approved!
      
      Hi ${fullName},
      
      Congratulations! Your KYC verification has been approved.
      
      You can now start accepting delivery orders and earn money with D-Ride.
      
      Make sure to:
      - Keep your app updated to receive order notifications
      - Maintain a high rating by providing excellent service
      - Follow all safety guidelines when making deliveries
      
      Best regards,
      The D-Ride Team
      
      This email was sent to ${email}
    `,
  };
};

/**
 * KYC rejected email template
 * @param {Object} data - Driver data
 * @returns {Object} Email template
 */
export const kycRejectedEmailTemplate = (data) => {
  const { fullName, email, reason } = data;
  
  return {
    subject: 'Your KYC Verification Needs Attention',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>KY Verification Issue</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #f44336; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .footer { text-align: center; padding: 20px; color: #666; }
          .button { display: inline-block; padding: 12px 24px; background: #f44336; color: white; text-decoration: none; border-radius: 4px; }
          .error-icon { font-size: 48px; color: #f44336; text-align: center; margin: 20px 0; }
          .reason-box { background: #fff; border-left: 4px solid #f44336; padding: 15px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>KY Verification Issue</h1>
          </div>
          <div class="content">
            <div class="error-icon">⚠</div>
            <p>Hi ${fullName},</p>
            <p>Your KYC verification has been <strong>rejected</strong>.</p>
            
            <div class="reason-box">
              <strong>Reason:</strong> ${reason || 'No specific reason provided'}
            </div>
            
            <p>Please update your documents and try again. Make sure:</p>
            <ul>
              <li>All documents are clear and readable</li>
              <li>Information matches your identity</li>
              <li>Documents are valid and not expired</li>
              <li>Images are well-lit and not blurry</li>
            </ul>
            <p style="text-align: center; margin: 30px 0;">
              <a href="#" class="button">Update Documents</a>
            </p>
          </div>
          <div class="footer">
            <p>Best regards,<br>The D-Ride Team</p>
            <p><small>This email was sent to ${email}</small></p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      KY Verification Issue
      
      Hi ${fullName},
      
      Your KYC verification has been rejected.
      
      Reason: ${reason || 'No specific reason provided'}
      
      Please update your documents and try again. Make sure:
      - All documents are clear and readable
      - Information matches your identity
      - Documents are valid and not expired
      - Images are well-lit and not blurry
      
      Best regards,
      The D-Ride Team
      
      This email was sent to ${email}
    `,
  };
};

/**
 * Order completed email template
 * @param {Object} data - Order data
 * @returns {Object} Email template
 */
export const orderCompletedEmailTemplate = (data) => {
  const { fullName, email, orderId, fare, driverName } = data;
  
  return {
    subject: `Order Completed - ${orderId}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Order Completed</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4CAF50; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .footer { text-align: center; padding: 20px; color: #666; }
          .button { display: inline-block; padding: 12px 24px; background: #4CAF50; color: white; text-decoration: none; border-radius: 4px; }
          .order-details { background: white; padding: 15px; border-radius: 5px; margin: 20px 0; }
          .fare { font-size: 24px; font-weight: bold; color: #4CAF50; text-align: center; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Order Completed!</h1>
          </div>
          <div class="content">
            <p>Hi ${fullName},</p>
            <p>Your order has been completed successfully${driverName ? ` by ${driverName}` : ''}.</p>
            
            <div class="order-details">
              <h3>Order Details</h3>
              <p><strong>Order ID:</strong> ${orderId}</p>
              ${driverName ? `<p><strong>Driver:</strong> ${driverName}</p>` : ''}
              <div class="fare">Total Fare: ₦${fare}</div>
            </div>
            
            <p>Thank you for using D-Ride! We hope you had a great experience.</p>
            <p style="text-align: center; margin: 30px 0;">
              <a href="#" class="button">Rate Your Experience</a>
            </p>
          </div>
          <div class="footer">
            <p>Best regards,<br>The D-Ride Team</p>
            <p><small>This email was sent to ${email}</small></p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      Order Completed
      
      Hi ${fullName},
      
      Your order has been completed successfully${driverName ? ` by ${driverName}` : ''}.
      
      Order Details:
      Order ID: ${orderId}
      ${driverName ? `Driver: ${driverName}` : ''}
      Total Fare: ₦${fare}
      
      Thank you for using D-Ride! We hope you had a great experience.
      
      Best regards,
      The D-Ride Team
      
      This email was sent to ${email}
    `,
  };
};

/**
 * Password reset email template
 * @param {Object} data - Reset data
 * @returns {Object} Email template
 */
export const passwordResetEmailTemplate = (data) => {
  const { fullName, email, otp } = data;
  
  return {
    subject: 'Password Reset Request',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #2196F3; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .footer { text-align: center; padding: 20px; color: #666; }
          .otp-box { background: white; border: 2px dashed #2196F3; padding: 20px; text-align: center; margin: 20px 0; }
          .otp-code { font-size: 32px; font-weight: bold; color: #2196F3; letter-spacing: 5px; }
          .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 4px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Password Reset</h1>
          </div>
          <div class="content">
            <p>Hi ${fullName},</p>
            <p>You requested a password reset for your D-Ride account.</p>
            
            <div class="otp-box">
              <p>Your OTP code is:</p>
              <div class="otp-code">${otp}</div>
            </div>
            
            <div class="warning">
              <strong>Important:</strong>
              <ul>
                <li>This OTP will expire in 60 seconds</li>
                <li>Never share this code with anyone</li>
                <li>If you didn't request this, please ignore this email</li>
              </ul>
            </div>
            
            <p>If you have any issues, please contact our support team.</p>
          </div>
          <div class="footer">
            <p>Best regards,<br>The D-Ride Team</p>
            <p><small>This email was sent to ${email}</small></p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      Password Reset
      
      Hi ${fullName},
      
      You requested a password reset for your D-Ride account.
      
      Your OTP code is: ${otp}
      
      Important:
      - This OTP will expire in 60 seconds
      - Never share this code with anyone
      - If you didn't request this, please ignore this email
      
      If you have any issues, please contact our support team.
      
      Best regards,
      The D-Ride Team
      
      This email was sent to ${email}
    `,
  };
};