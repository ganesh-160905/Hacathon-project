import { v4 as uuidv4 } from 'uuid';
import twilio from 'twilio';

// SMS Service with Twilio integration for real SMS delivery
class SMSService {
  constructor() {
    // Twilio credentials from environment variables
    this.accountSid = process.env.TWILIO_ACCOUNT_SID;
    this.authToken = process.env.TWILIO_AUTH_TOKEN;
    this.twilioPhone = process.env.TWILIO_PHONE_NUMBER;
    
    // Initialize Twilio client if credentials are available
    if (this.accountSid && this.authToken && this.twilioPhone) {
      this.client = twilio(this.accountSid, this.authToken);
      this.enabled = true;
      console.log('[SMS] Twilio SMS service initialized');
    } else {
      this.enabled = false;
      console.log('[SMS] Running in MOCK mode - configure Twilio credentials in .env to send real SMS');
    }
  }

  async sendOTP(phoneNumber, code) {
    const messageId = uuidv4();
    
    // Format phone number for Indian numbers (add +91 if not present)
    let formattedPhone = phoneNumber;
    if (!phoneNumber.startsWith('+')) {
      // Assume Indian number if no country code
      formattedPhone = `+91${phoneNumber}`;
    }

    const message = `Your Zero Trust Authentication OTP is: ${code}\n\nValid for 5 minutes.\n\nDo not share this code with anyone.`;

    try {
      if (this.enabled) {
        // Send real SMS via Twilio
        const twilioResponse = await this.client.messages.create({
          body: message,
          from: this.twilioPhone,
          to: formattedPhone
        });

        console.log(`[SMS] ✓ OTP sent to ${formattedPhone}: ${code} (Twilio SID: ${twilioResponse.sid})`);
        
        return {
          success: true,
          messageId: twilioResponse.sid,
          status: twilioResponse.status,
          provider: 'twilio'
        };
      } else {
        // Mock mode - log to console only
        console.log(`[SMS] 📱 MOCK MODE - OTP for ${formattedPhone}: ${code}`);
        console.log(`[SMS] Message: ${message}`);
        
        return {
          success: true,
          messageId: messageId,
          provider: 'mock',
          note: 'Configure Twilio credentials to send real SMS'
        };
      }
    } catch (error) {
      console.error('[SMS] Error sending OTP:', error.message);
      
      // Fallback to console logging if SMS fails
      console.log(`[SMS] ⚠️ Fallback - OTP for ${formattedPhone}: ${code}`);
      
      return {
        success: false,
        error: error.message,
        messageId: messageId,
        fallbackCode: code
      };
    }
  }
}

export default new SMSService();
