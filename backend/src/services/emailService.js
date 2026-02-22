import nodemailer from 'nodemailer';
import { v4 as uuidv4 } from 'uuid';
import db from './dbService.js';

// Email OTP Service with multiple provider support
class EmailService {
  constructor() {
    this.emailUser = process.env.EMAIL_USER;
    this.emailPassword = process.env.EMAIL_PASSWORD;
    this.enabled = false;
    this.provider = null;
    
    // Try to initialize email service with multiple configurations
    this.initializeEmailService();
  }

  initializeEmailService() {
    if (!this.emailUser || !this.emailPassword) {
      console.log('[EMAIL] ⚠️ Email service disabled - credentials not configured in .env');
      this.enabled = false;
      return;
    }

    try {
      // Try Gmail with TLS (port 587) - most reliable
      console.log('[EMAIL] Initializing Gmail SMTP (Port 587 - TLS)...');
      this.transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false, // TLS instead of SSL
        auth: {
          user: this.emailUser,
          pass: this.emailPassword
        },
        connectionTimeout: 5000,
        socketTimeout: 5000
      });
      
      this.enabled = true;
      this.provider = 'gmail-tls';
      console.log('[EMAIL] ✅ Gmail OTP service initialized (TLS Mode) ✓');
    } catch (error) {
      console.error('[EMAIL] Failed to initialize email service:', error.message);
      this.enabled = false;
    }
  }

  async sendOTP(email, code, username) {
    const messageId = uuidv4();
    
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { padding: 40px 30px; }
          .otp-box { background-color: #f8f9fa; border: 2px dashed #667eea; border-radius: 8px; padding: 20px; text-align: center; margin: 30px 0; }
          .otp-code { font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 8px; font-family: 'Courier New', monospace; }
          .warning { background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 4px; }
          .footer { background-color: #f8f9fa; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; color: #6c757d; font-size: 12px; }
          .button { display: inline-block; padding: 12px 30px; background-color: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 Zero Trust Authentication</h1>
            <p>One-Time Password (OTP) Verification</p>
          </div>
          <div class="content">
            <h2>Hello ${username || 'User'}!</h2>
            <p>You requested a login verification code. Please use the following OTP to complete your authentication:</p>
            
            <div class="otp-box">
              <p style="margin: 0; color: #6c757d; font-size: 14px;">Your OTP Code</p>
              <div class="otp-code">${code}</div>
              <p style="margin: 10px 0 0 0; color: #6c757d; font-size: 12px;">Valid for 5 minutes</p>
            </div>

            <div class="warning">
              <strong>⚠️ Security Warning:</strong>
              <ul style="margin: 10px 0 0 0; padding-left: 20px;">
                <li>Never share this code with anyone</li>
                <li>Zero Trust team will never ask for your OTP</li>
                <li>If you didn't request this code, please ignore this email</li>
              </ul>
            </div>

            <p>This code will expire in <strong>2 minutes</strong>. If you didn't request this code, you can safely ignore this email.</p>
          </div>
          <div class="footer">
            <p>© 2026 Zero Trust Monitoring System</p>
            <p>This is an automated message, please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const textContent = `
Zero Trust Authentication - OTP Verification

Hello ${username || 'User'}!

Your One-Time Password (OTP) is: ${code}

This code is valid for 2 minutes.

Security Warning:
- Never share this code with anyone
- Zero Trust team will never ask for your OTP
- If you didn't request this code, please ignore this email

© 2026 Zero Trust Monitoring System
    `;

    try {
      if (this.enabled) {
        // ⚡ FAST MODE: Send email asynchronously without waiting
        // This returns immediately and sends email in background
        this.sendEmailAsync(email, code, username, htmlContent);
        
        console.log(`[EMAIL] 🚀 Async send initiated for ${email}`);
        
        return {
          success: true,
          messageId: messageId,
          provider: 'gmail',
          email: email,
          async: true
        };
      } else {
        // Mock mode - log to console only
        console.log(`[EMAIL] 📧 MOCK MODE - OTP for ${email}: ${code}`);
        console.log(`[EMAIL] Configure Gmail credentials in .env to send real emails`);
        
        return {
          success: true,
          messageId: messageId,
          provider: 'mock',
          note: 'Configure Gmail credentials to send real emails'
        };
      }
    } catch (error) {
      console.error('[EMAIL] Unexpected error:', error.message);
      console.log(`[EMAIL] ⚠️ Fallback - OTP for ${email}: ${code}`);
      
      return {
        success: true,
        messageId: messageId,
        fallbackCode: code,
        provider: 'fallback',
        error: 'Email delivery failed but OTP is valid'
      };
    }
  }

  async sendThreatAlert(threatType, details) {
    try {
      const adminEmails = await db.getAdminEmails?.() || [];
      const adminEmail = process.env.ADMIN_EMAIL || (adminEmails.length ? adminEmails[0] : null);
      if (!adminEmail) {
        console.log('[EMAIL] No admin email configured - threat alert logged:', threatType, details);
        return { success: false, reason: 'No admin email' };
      }

      const subject = `Zero Trust Alert: ${threatType}`;
      const html = `
        <h2>Security Threat Detected</h2>
        <p><strong>Type:</strong> ${threatType}</p>
        <pre>${JSON.stringify(details, null, 2)}</pre>
        <p>Time: ${new Date().toISOString()}</p>
      `;

      if (this.enabled) {
        await this.transporter.sendMail({
          from: `"Zero Trust Security" <${this.emailUser}>`,
          to: adminEmail,
          subject,
          html
        });
        console.log(`[EMAIL] Threat alert sent to admin: ${threatType}`);
        return { success: true };
      }
      console.log(`[EMAIL] MOCK - Threat alert: ${threatType}`, details);
      return { success: true, mock: true };
    } catch (err) {
      console.error('[EMAIL] Threat alert failed:', err.message);
      return { success: false, error: err.message };
    }
  }

  // Send email without blocking the response
  async sendEmailAsync(email, code, username, htmlContent) {
    try {
      // Fire and forget - don't await or retry
      this.transporter.sendMail({
        from: `"Zero Trust Security" <${this.emailUser}>`,
        to: email,
        subject: `🔐 Your OTP Code: ${code} - Valid for 2 minutes`,
        text: `Your OTP is: ${code}`,
        html: htmlContent
      }).then(info => {
        console.log(`[EMAIL] ✅ Async sent to ${email}: ${info.messageId}`);
      }).catch(err => {
        console.log(`[EMAIL] ⚠️ Async failed for ${email}: ${err.message}`);
      });
    } catch (error) {
      console.error('[EMAIL] Async error:', error.message);
    }
  }
}

export default new EmailService();
