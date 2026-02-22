# SMS Setup Guide - Send Real OTP to Mobile

## 🚀 Quick Setup with Twilio

### Step 1: Create Twilio Account
1. Go to [https://www.twilio.com/try-twilio](https://www.twilio.com/try-twilio)
2. Sign up for a **FREE trial account**
3. Verify your email and phone number

### Step 2: Get a Phone Number
1. In Twilio Console, go to **Phone Numbers** → **Manage** → **Buy a number**
2. Choose a number with **SMS capability**
3. For India: Select numbers that can send SMS to India (+91)
4. Click **Buy** (free with trial credits)

### Step 3: Get Your Credentials
1. Go to [Twilio Console](https://console.twilio.com/)
2. Find your **Account SID** and **Auth Token**
3. Copy your Twilio phone number

### Step 4: Configure Backend
1. Open `backend/.env` file
2. Add your credentials:
```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890
```

### Step 5: Install Dependencies & Restart
```bash
cd backend
npm install
npm run dev
```

## 📱 Testing

### Trial Account Limitations
- **Trial accounts** can only send SMS to **verified phone numbers**
- To test with your Indian number:
  1. Go to Twilio Console → **Phone Numbers** → **Verified Caller IDs**
  2. Click **"+ Add a new number"**
  3. Enter your Indian mobile number (with +91)
  4. Verify via the OTP they send

### Production Ready
- Upgrade to a **paid plan** to send SMS to any number
- No verification needed for recipients
- Better rates for bulk SMS

## 💡 Alternative: Indian SMS Providers

For better Indian SMS delivery, consider:

### MSG91 (Indian Provider)
- Better rates for Indian numbers
- No trial limitations
- Sign up: [https://msg91.com](https://msg91.com)

### AWS SNS
- Part of AWS free tier
- Good for production
- Sign up: [https://aws.amazon.com/sns/](https://aws.amazon.com/sns/)

## 🔒 Current Status

**Without credentials:** System runs in **MOCK mode** - OTP shows in console only

**With credentials:** Real SMS sent to mobile numbers via Twilio

## ✅ Verification

Once configured, you'll see:
```
[SMS] Twilio SMS service initialized
[SMS] ✓ OTP sent to +919876543210: 123456 (Twilio SID: SM...)
```

Instead of:
```
[SMS] 📱 MOCK MODE - OTP for +919876543210: 123456
```
