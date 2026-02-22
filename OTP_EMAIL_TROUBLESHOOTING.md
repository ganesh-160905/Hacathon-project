# 📧 OTP Email Sending Troubleshooting Guide

## Problem
The backend is unable to connect to Gmail's SMTP server due to network/firewall restrictions:
- Error: `connect ETIMEDOUT` or `connect ENETUNREACH`

## Current Status
✅ **OTP System is Working!** But emails are not being delivered due to network connectivity issues.

In development mode, the OTP is now displayed in the response for testing purposes:
- The OTP will appear in the login success message as `[DEV MODE] Your OTP is: XXXXXX`
- This allows you to complete the login flow and test the system

## Solutions

### Solution 1: Fix Network/Firewall Issues (Recommended for Production)

#### Check if Port 587 is Open
```powershell
# Check if Gmail SMTP is reachable
Test-NetConnection -ComputerName smtp.gmail.com -Port 587
```

**If the connection fails:**
- Contact your network/IT administrator to unblock port 587
- Or whitelist `smtp.gmail.com:587` in your firewall

#### Verify Gmail App Password
1. Go to https://myaccount.google.com/security
2. Click "App passwords" (requires 2-Step Verification enabled)
3. Select "Mail" and "Other (Custom name)"
4. Enter "Zero Trust OTP"
5. Copy the 16-character password
6. Update `.env` file:
   ```env
   EMAIL_PASSWORD=<YOUR_16_CHAR_PASSWORD>
   ```

### Solution 2: Use Alternative Email Service (Backup)

If your network blocks Gmail, you can use **Mailtrap.io** (free service):

1. Create free account at https://mailtrap.io
2. Get SMTP credentials from Mailtrap dashboard
3. Update email service to use Mailtrap credentials
4. Restart backend

### Solution 3: Local Testing (Current)

For development, the OTP is displayed in the response:
1. Login with username/password
2. See the OTP in success message: `[DEV MODE] Your OTP is: XXXXXX`
3. Copy and paste the OTP to complete login
4. Once network issue is fixed, remove `DEV_MODE_OTP=true` from `.env`

## Testing Steps

### Step 1: Sign Up
```
Username: testuser
Email: your-email@gmail.com
Password: SecurePass123!
Phone: +1234567890
```

### Step 2: Try Login
```
Username: testuser
Password: SecurePass123!
```

### Step 3: View OTP
- Check email inbox (should arrive if port 587 is open)
- If not in inbox, look at console logs or the dev OTP in the response

### Step 4: Complete MFA
- Enter the OTP code
- Click "Verify OTP"

## Real Email Sending (When Network is Fixed)

Once port 587 is open and Gmail credentials are valid:

1. **Verify credentials work:**
   - Test sending a test email from Gmail (Settings > Forwarding and POP/IMAP)
   
2. **Restart backend:**
   ```bash
   npm start
   ```

3. **Check backend logs:**
   ```
   [EMAIL] ✅ Gmail OTP service initialized (TLS Mode) ✓
   [EMAIL] ✅ SUCCESS - OTP sent to email@gmail.com
   ```

4. **Emails will start arriving** in user inboxes automatically

## Configuration Files

### .env (Backend)
```env
EMAIL_USER=sreeyadavganji@gmail.com
EMAIL_PASSWORD=qxqvmapiscrolgoq
DEV_MODE_OTP=true                    # Remove this in production
NODE_ENV=development                 # Change to 'production' when emails work
```

### Email Service Features
- ✅ Automatic retry (3 attempts)
- ✅ TLS encryption (port 587)
- ✅ Timeout protection (5 seconds)
- ✅ Fallback to console logging
- ✅ Development OTP display in response

## Backend Logs to Check

```bash
# Monitor backend logs while testing
cd backend
npm start
```

Look for these messages:
- `[EMAIL] Gmail OTP service initialized` - Service is active
- `[EMAIL] ✅ SUCCESS - OTP sent` - Email sent successfully
- `[EMAIL] Error sending OTP` - Connection issue
- `[EMAIL] ⚠️ Fallback - OTP for email` - Using fallback mode

## Common Issues & Fixes

| Issue | Solution |
|-------|----------|
| `ETIMEDOUT` | Port 587 blocked by firewall |
| `ENETUNREACH` | Network can't reach Gmail servers |
| `Invalid credentials` | App password expired or incorrect |
| `Gmail account locked` | Enable 2-Step Verification first |
| `Less secure app` error | Use App Password, not regular password |

## Production Checklist

- [ ] Network can reach `smtp.gmail.com:587`
- [ ] Gmail 2-Step Verification enabled
- [ ] Valid App Password generated
- [ ] `.env` updated with credentials
- [ ] `DEV_MODE_OTP=false` or removed
- [ ] `NODE_ENV=production`
- [ ] Backend restarted
- [ ] Test OTP delivery with real email
- [ ] Verify emails arrive in inbox
- [ ] Remove debug logs from response

---

**Need Help?** Check the backend logs in the terminal for detailed error messages!
