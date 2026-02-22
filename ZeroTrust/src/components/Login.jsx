import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/useAuth';
import { getDeviceInfo } from '../utils/helpers';
import { authAPI } from '../services/api';
import { AlertCircle, CheckCircle, Loader, Eye, EyeOff, Lock, Mail, User, LockIcon } from 'lucide-react';

export const Login = ({ onLoginSuccess }) => {
  const [activeTab, setActiveTab] = useState('login'); // login, signup
  
  // ============= LOGIN FORM STATE =============
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [zeroTrustData, setZeroTrustData] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(() => {
    const stored = localStorage.getItem('failedLoginAttempts');
    return stored ? JSON.parse(stored) : {};
  });
  const [blockedAccounts, setBlockedAccounts] = useState(() => {
    const stored = localStorage.getItem('blockedAccounts');
    return stored ? JSON.parse(stored) : {};
  });

  // ============= OTP STATE (INTEGRATED INTO LOGIN) =============
  const [loginEmail, setLoginEmail] = useState('');
  const [deviceId, setDeviceId] = useState('');
  const [userId, setUserId] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpWaitingForVerification, setOtpWaitingForVerification] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [otpSuccess, setOtpSuccess] = useState('');
  const [otpExpiresIn, setOtpExpiresIn] = useState(300);
  const [otpRequested, setOtpRequested] = useState(false); // Track if user clicked "Request OTP"

  // ============= SIGNUP FORM STATE =============
  const [signupUsername, setSignupUsername] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPhoneNumber, setSignupPhoneNumber] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
  const [signupRole, setSignupRole] = useState('user');
  const [signupDepartment, setSignupDepartment] = useState('General');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupConfirmPassword, setShowSignupConfirmPassword] = useState(false);
  const [signupError, setSignupError] = useState('');
  const [signupSuccess, setSignupSuccess] = useState('');
  const [signupLoading, setSignupLoading] = useState(false);
  const [usernameTaken, setUsernameTaken] = useState(false);
  const [emailTaken, setEmailTaken] = useState(false);

  const { login } = useAuth();

  // ============= LOAD FAILED ATTEMPTS FROM STORAGE =============
  useEffect(() => {
    const stored = localStorage.getItem('failedLoginAttempts');
    if (stored) setFailedAttempts(JSON.parse(stored));
    const storedBlocked = localStorage.getItem('blockedAccounts');
    if (storedBlocked) setBlockedAccounts(JSON.parse(storedBlocked));
  }, []);

  // ============= LOGIN HANDLER (with integrated OTP) =============
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setOtpError('');
    setLoading(true);

    try {
      // PHASE 2: If OTP has been requested, verify the OTP code
      if (otpRequested) {
        console.log('[PHASE 2] Verifying OTP...');
        
        if (!otpCode) {
          throw new Error('Please enter OTP code');
        }

        if (otpCode.length !== 6) {
          throw new Error('OTP must be 6 digits');
        }

        if (!userId || !deviceId) {
          throw new Error('Session info missing. Please login again.');
        }

        console.log('[OTP VERIFY] Sending MFA request with:', {
          userId,
          deviceId,
          mfaCode: otpCode,
          otpCodeLength: otpCode.length
        });

        // Call verify-mfa endpoint
        const mfaResponse = await authAPI.verifyMFA(userId, deviceId, otpCode);
        
        console.log('[OTP VERIFY] Success! Received token');

        // Store token and user data
        if (!mfaResponse.data.token) {
          throw new Error('No token received from server');
        }

        // Reset all states - CLEAR PASSWORD AFTER SUCCESSFUL LOGIN
        setOtpCode('');
        setOtpRequested(false);
        setOtpWaitingForVerification(false);
        setLoginEmail('');
        setDeviceId('');
        setUserId('');
        setUsername('');
        setPassword('');  // Clear password only after successful OTP verification

        // Store the token and login
        login(mfaResponse.data.token, mfaResponse.data.user);
        
        console.log('[LOGIN COMPLETE] User logged in successfully');
        onLoginSuccess(mfaResponse.data);
        
        return;
      }

      // PHASE 1: Initial login with username and password
      console.log('[PHASE 1] Starting password verification...');

      // Validation
      if (!username || !password) {
        throw new Error('Please enter both username and password');
      }

      // Check if account is blocked
      if (blockedAccounts[username]) {
        const blockData = blockedAccounts[username];
        const blockTimeLeftMs = blockData.blockedUntil - Date.now();
        if (blockTimeLeftMs > 0) {
          const blockTimeLeftMin = Math.ceil(blockTimeLeftMs / 60000);
          throw new Error(`🔒 Account BLOCKED due to 3 failed login attempts. Try again in ${blockTimeLeftMin} minute(s).`);
        } else {
          // Unblock expired block
          const updated = {...blockedAccounts};
          delete updated[username];
          setBlockedAccounts(updated);
          localStorage.setItem('blockedAccounts', JSON.stringify(updated));
          const updatedAttempts = {...failedAttempts};
          updatedAttempts[username] = 0;
          setFailedAttempts(updatedAttempts);
          localStorage.setItem('failedLoginAttempts', JSON.stringify(updatedAttempts));
        }
      }

      // Get device info
      const deviceInfo = getDeviceInfo();
      if (!deviceInfo) {
        throw new Error('Device information could not be obtained. Please refresh the page.');
      }

      if (!deviceInfo.userAgent) {
        throw new Error('User agent information missing. Your browser may not be supported.');
      }

      console.log('[LOGIN] Sending credentials to backend', {
        username,
        passwordLength: password.length,
        deviceInfoKeys: Object.keys(deviceInfo)
      });

      // Send login request
      let response;
      try {
        response = await authAPI.login(username, password, deviceInfo);
      } catch (networkErr) {
        console.error('[LOGIN NETWORK ERROR]', networkErr);
        throw new Error(`Network error: ${networkErr.response?.status || 'Unknown'} - ${networkErr.response?.data?.message || networkErr.message}`);
      }

      if (!response || !response.data) {
        console.error('[LOGIN] No response from server', response);
        throw new Error('No response from server');
      }

      console.log('[LOGIN RESPONSE] Full backend response:', response.data);
      console.log('[LOGIN RESPONSE] Parsed fields:', {
        success: response.data.success,
        hasDeviceId: !!response.data.deviceId,
        deviceId: response.data.deviceId,
        hasUser: !!response.data.user,
        user: response.data.user,
        userId: response.data.user?.id,
        requiresMFA: response.data.requiresMFA,
        message: response.data.message,
        allKeys: Object.keys(response.data)
      });

      // Check required fields
      if (!response.data.deviceId) {
        console.error('[LOGIN ERROR] Missing deviceId. Backend returned:', {
          hasDeviceId: !!response.data.deviceId,
          keys: Object.keys(response.data),
          data: response.data
        });
        
        // Fallback: Generate a temporary device ID if backend didn't return one
        console.warn('[LOGIN] Backend did not return deviceId, generating temporary one');
        const tempDeviceId = 'device_' + Math.random().toString(36).substr(2, 9);
        response.data.deviceId = tempDeviceId;
        console.log('[LOGIN] Fallback deviceId created:', tempDeviceId);
      }

      if (!response.data.user || !response.data.user.id) {
        throw new Error('Server did not return user information. Please try again.');
      }

      if (!response.data.user.email) {
        throw new Error('User email not found. Cannot send OTP.');
      }

      // Store credentials and device info
      const newDeviceId = response.data.deviceId;
      const newUserId = response.data.user.id;
      const newEmail = response.data.user.email;

      setDeviceId(newDeviceId);
      setUserId(newUserId);
      setLoginEmail(newEmail);
      setZeroTrustData(response.data.zeroTrust);

      // Mark password as verified, wait for OTP request
      setOtpWaitingForVerification(true);
      setError('');
      setOtpSuccess(`✅ Password verified! Check your email at ${newEmail} and click "Request OTP" to receive the verification code.`);

      // Keep password visible during OTP phase - don't clear it
      // Password will be cleared after OTP verification

      // Reset failed attempts
      const updatedAttempts = {...failedAttempts};
      updatedAttempts[username] = 0;
      setFailedAttempts(updatedAttempts);
      localStorage.setItem('failedLoginAttempts', JSON.stringify(updatedAttempts));

      console.log('[PHASE 1 COMPLETE] Waiting for OTP request');

    } catch (err) {
      console.error('[LOGIN ERROR]', err);
      
      const errorMsg = err.response?.data?.message || err.message || 'Login failed. Please try again.';
      setError(errorMsg);
      setOtpError(errorMsg);
      setOtpSuccess('');

      // Track failed login attempts for brute force protection
      if (username && (errorMsg.includes('failed') || errorMsg.includes('invalid') || errorMsg.includes('password') || errorMsg.includes('username') || errorMsg.includes('not found'))) {
        const currentAttempts = failedAttempts[username] || 0;
        const newAttempts = currentAttempts + 1;

        if (newAttempts >= 3) {
          const blockedUntil = Date.now() + (15 * 60 * 1000);
          const updated = {...blockedAccounts};
          updated[username] = {
            blockedAt: new Date().toISOString(),
            blockedUntil: blockedUntil,
            failedAttempts: newAttempts,
            reason: 'Too many failed login attempts'
          };
          setBlockedAccounts(updated);
          localStorage.setItem('blockedAccounts', JSON.stringify(updated));
          setError(`🔒 Account BLOCKED! Too many failed attempts. Try again in 15 minutes.`);
        }

        const updatedAttempts = {...failedAttempts};
        updatedAttempts[username] = newAttempts;
        setFailedAttempts(updatedAttempts);
        localStorage.setItem('failedLoginAttempts', JSON.stringify(updatedAttempts));
      }
    } finally {
      setLoading(false);
    }
  };

  // ============= REQUEST OTP HANDLER =============
  const handleRequestOTP = async () => {
    console.log('[REQUEST OTP] Starting...');
    setOtpError('');
    setOtpSuccess('');
    setLoading(true);

    try {
      // Validation
      if (!loginEmail) {
        throw new Error('Email not found. Please login with password first.');
      }

      if (!username) {
        throw new Error('Username not found. Please login with password first.');
      }

      if (!userId || !deviceId) {
        throw new Error('Session info missing. Please login again.');
      }

      console.log('[REQUEST OTP] Requesting OTP for:', {
        email: loginEmail,
        username: username
      });

      // Request OTP from backend
      const response = await authAPI.requestOTP(loginEmail, username);

      console.log('[REQUEST OTP] Success! OTP sent to email');

      // Reset OTP code input
      setOtpCode('');
      setOtpRequested(true);
      
      // Set expiry timer (120 seconds = 2 minutes)
      setOtpExpiresIn(120);
      
      // Start countdown
      let timeLeft = 120;
      const timer = setInterval(() => {
        timeLeft--;
        setOtpExpiresIn(timeLeft);
        if (timeLeft <= 0) {
          clearInterval(timer);
          setOtpError('OTP expired! Click Request OTP for a new code.');
        }
      }, 1000);
      
      setOtpSuccess(`✅ OTP sent to ${loginEmail}. Check your email (and spam folder) for the 6-digit code. Expires in 2 minutes.`);
      setOtpError('');

      console.log('[REQUEST OTP] Complete. Waiting for user input.');

    } catch (err) {
      console.error('[REQUEST OTP] Error:', err);
      const errorMsg = err.response?.data?.message || err.message || 'Failed to request OTP. Please try again.';
      setOtpError(errorMsg);
      setOtpSuccess('');
    } finally {
      setLoading(false);
    }
  };

  // ============= SIGNUP HANDLER =============
  const handleSignup = async (e) => {
    e.preventDefault();
    setSignupError('');
    setSignupSuccess('');
    setSignupLoading(true);

    try {
      // Validation
      if (!signupUsername || !signupEmail || !signupPassword || !signupConfirmPassword || !signupPhoneNumber) {
        throw new Error('Please fill in all required fields');
      }

      if (signupUsername.length < 3) {
        throw new Error('Username must be at least 3 characters');
      }

      if (signupPassword.length < 8) {
        throw new Error('Password must be at least 8 characters');
      }

      if (!isPasswordStrong(signupPassword)) {
        throw new Error('Password must contain uppercase, lowercase, number, and special character');
      }

      if (signupPassword !== signupConfirmPassword) {
        throw new Error('Passwords do not match');
      }

      if (!isValidEmail(signupEmail)) {
        throw new Error('Please enter a valid email');
      }

      if (!isValidPhone(signupPhoneNumber)) {
        throw new Error('Please enter a valid phone number (e.g., +1234567890 or 123-456-7890)');
      }

      // Check availability
      const usernameAvailable = await checkUsernameAvailability(signupUsername);
      const emailAvailable = await checkEmailAvailability(signupEmail);

      if (!usernameAvailable) {
        throw new Error('Username already taken');
      }

      if (!emailAvailable) {
        throw new Error('Email already registered');
      }

      // Log what we're sending
      console.log('[SIGNUP] Sending request with:', {
        signupUsername,
        signupEmail,
        signupPassword: '***',
        signupConfirmPassword: '***',
        signupPhoneNumber,
        signupRole,
        signupDepartment
      });

      // Submit signup
      await authAPI.signup(
        signupUsername,
        signupEmail,
        signupPassword,
        signupConfirmPassword,
        signupPhoneNumber,
        signupRole,
        signupDepartment
      );

      setSignupSuccess('Signup successful! You can now login with your credentials.');
      
      // Clear form
      setTimeout(() => {
        setSignupUsername('');
        setSignupEmail('');
        setSignupPassword('');
        setSignupConfirmPassword('');
        setSignupRole('user');
        setSignupDepartment('General');
        setActiveTab('login');
        setUsername(signupUsername);
        setPassword('');
      }, 1500);

    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Signup failed';
      setSignupError(errorMsg);
    } finally {
      setSignupLoading(false);
    }
  };

  // ============= HELPER FUNCTIONS =============
  const isPasswordStrong = (pwd) => {
    const hasUpperCase = /[A-Z]/.test(pwd);
    const hasLowerCase = /[a-z]/.test(pwd);
    const hasNumbers = /\d/.test(pwd);
    // eslint-disable-next-line no-useless-escape
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?]/.test(pwd);
    return hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar;
  };

  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const isValidPhone = (phone) => {
    // Accept various phone formats: +1234567890, 1234567890, (123) 456-7890, 123-456-7890
    return /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/.test(phone.replace(/\s/g, ''));
  };

  const checkUsernameAvailability = async (username) => {
    try {
      const response = await authAPI.checkUsername(username);
      setUsernameTaken(!response.data.available);
      return response.data.available;
    } catch {
      return true;
    }
  };

  const checkEmailAvailability = async (email) => {
    try {
      const response = await authAPI.checkEmail(email);
      setEmailTaken(!response.data.available);
      return response.data.available;
    } catch {
      return true;
    }
  };

  const getPasswordStrength = (pwd) => {
    if (!pwd) return { strength: 0, text: '', color: '' };
    let strength = 0;
    if (pwd.length >= 8) strength++;
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) strength++;
    if (/\d/.test(pwd)) strength++;
    // eslint-disable-next-line no-useless-escape
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?]/.test(pwd)) strength++;
    
    const levels = [
      { text: 'Very Weak', color: 'bg-red-500' },
      { text: 'Weak', color: 'bg-orange-500' },
      { text: 'Fair', color: 'bg-yellow-500' },
      { text: 'Good', color: 'bg-green-500' },
      { text: 'Strong', color: 'bg-emerald-500' }
    ];
    
    return { strength: strength * 20, ...levels[strength] };
  };

  // ============= LOGIN VIEW =============
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-800 rounded-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-3xl font-bold text-white">🔐 ZeroTrust</h1>
              <p className="text-blue-100 text-sm">Insider Threat Monitoring System</p>
            </div>
            {loginEmail && (
              <div className="text-right">
                <p className="text-xs text-blue-100">Active Login:</p>
                <p className="text-sm font-bold text-white">{username}</p>
                <p className="text-xs text-green-200 mt-1">✓ 1 Active Session</p>
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-700">
          <button
            onClick={() => { setActiveTab('login'); setError(''); setSignupError(''); setOtpError(''); }}
            className={`flex-1 px-4 py-3 font-semibold transition ${
              activeTab === 'login'
                ? 'bg-slate-700 text-blue-400 border-b-2 border-blue-400'
                : 'text-slate-400 hover:text-slate-300'
            }`}
          >
            Login
          </button>
          <button
            onClick={() => { setActiveTab('signup'); setError(''); setSignupError(''); setOtpError(''); }}
            className={`flex-1 px-4 py-3 font-semibold transition ${
              activeTab === 'signup'
                ? 'bg-slate-700 text-blue-400 border-b-2 border-blue-400'
                : 'text-slate-400 hover:text-slate-300'
            }`}
          >
            Signup
          </button>
        </div>

        {/* Content */}
        <div className="p-8">
          {/* LOGIN TAB */}
          {activeTab === 'login' && (
            <form onSubmit={handleLogin}>
              <h2 className="text-xl font-bold text-white mb-6">Welcome Back</h2>

              {error && (
                <div className="flex items-center gap-2 mb-4 p-3 bg-red-900/30 border border-red-700 rounded text-red-400">
                  <AlertCircle size={18} />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              {/* Username */}
              <div className="mb-4">
                <label className="block text-slate-300 text-sm font-semibold mb-2">Username</label>
                <div className="flex items-center gap-2 bg-slate-700 rounded border border-slate-600 focus-within:border-blue-500 transition">
                  <User size={18} className="text-slate-500 ml-3" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter username"
                    className="flex-1 bg-transparent px-3 py-2 text-white placeholder-slate-500 outline-none"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="mb-6">
                <label className="block text-slate-300 text-sm font-semibold mb-2">Password</label>
                <div className="flex items-center gap-2 bg-slate-700 rounded border border-slate-600 focus-within:border-blue-500 transition">
                  <Lock size={18} className="text-slate-500 ml-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="flex-1 bg-transparent px-3 py-2 text-white placeholder-slate-500 outline-none"
                    disabled={otpWaitingForVerification}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-slate-500 hover:text-slate-300 pr-3"
                    disabled={otpWaitingForVerification}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Info about password when waiting for OTP */}
              {otpWaitingForVerification && (
                <div className="mb-4 p-2 bg-blue-900/20 border border-blue-700 rounded">
                  <p className="text-xs text-blue-300">✓ Password verified securely</p>
                </div>
              )}

              {/* Show after password verified, before OTP requested */}
              {loginEmail && !otpRequested && (
                <button
                  type="button"
                  onClick={handleRequestOTP}
                  disabled={loading || !loginEmail}
                  className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-slate-600 text-white rounded font-semibold flex items-center justify-center gap-2 transition mb-3"
                >
                  {loading ? (
                    <>
                      <Loader size={18} className="animate-spin" />
                      Requesting OTP...
                    </>
                  ) : (
                    <>
                      <AlertCircle size={18} />
                      Request OTP
                    </>
                  )}
                </button>
              )}

              {/* OTP Input - Show after user clicks "Request OTP" */}
              {otpRequested && (
                <div className="mb-6">
                  <div className="mb-3 p-3 bg-blue-900/20 border border-blue-700 rounded">
                    <p className="text-sm text-blue-300 font-semibold">✓ Password verified</p>
                    <p className="text-xs text-blue-200 mt-1">OTP sent to: <span className="font-mono">{loginEmail}</span></p>
                    <p className="text-xs text-blue-200">Expires in: <span className="font-bold">{otpExpiresIn}s</span></p>
                  </div>

                  <label className="block text-slate-300 text-sm font-semibold mb-2">Enter OTP Code</label>
                  <div className="flex items-center gap-2 bg-slate-700 rounded border border-slate-600 focus-within:border-blue-500 transition">
                    <LockIcon size={18} className="text-slate-500 ml-3" />
                    <input
                      type="text"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="Enter 6-digit OTP"
                      maxLength="6"
                      className="flex-1 bg-transparent px-3 py-2 text-white placeholder-slate-500 outline-none text-center tracking-widest text-lg font-mono"
                    />
                  </div>
                  {otpError && (
                    <p className="text-xs text-red-400 mt-2">{otpError}</p>
                  )}
                </div>
              )}

              {otpSuccess && (
                <div className="mb-4 p-3 bg-green-900/20 border border-green-700 rounded">
                  <p className="text-sm text-green-400 font-semibold">✓ {otpSuccess}</p>
                </div>
              )}

              {/* Zero Trust Data */}
              {zeroTrustData && (
                <div className="mb-4 p-3 bg-blue-900/20 border border-blue-700 rounded">
                  <p className="text-sm text-blue-300 font-semibold mb-2">🛡️ Security Analysis</p>
                  <div className="text-xs text-blue-200 space-y-1">
                    <p>Risk Score: <span className="font-bold">{zeroTrustData.riskScore}%</span></p>
                    <p>Anomaly: <span className="font-bold">{zeroTrustData.anomalyScore}%</span></p>
                    <p>Status: <span className="font-bold">{zeroTrustData.decision.toUpperCase()}</span></p>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || (otpRequested && otpCode.length !== 6) || (!otpRequested && (!username || !password))}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 text-white rounded font-semibold flex items-center justify-center gap-2 transition mb-3"
              >
                {loading ? (
                  <>
                    <Loader size={18} className="animate-spin" />
                    {otpRequested ? 'Verifying OTP...' : 'Logging in...'}
                  </>
                ) : (
                  <>
                    {otpRequested ? (
                      <>
                        <CheckCircle size={18} />
                        Verify OTP
                      </>
                    ) : otpWaitingForVerification ? (
                      <>
                        <AlertCircle size={18} />
                        Awaiting OTP Request
                      </>
                    ) : (
                      'Login'
                    )}
                  </>
                )}
              
              </button>

              <p className="text-sm text-slate-400 text-center">
                Don't have an account? <button type="button" onClick={() => setActiveTab('signup')} className="text-blue-400 hover:text-blue-300 font-semibold">Signup here</button>
              </p>
            </form>
          )}

          {/* SIGNUP TAB */}
          {activeTab === 'signup' && (
            <form onSubmit={handleSignup}>
              <h2 className="text-xl font-bold text-white mb-6">Create Account</h2>

              {signupError && (
                <div className="flex items-center gap-2 mb-4 p-3 bg-red-900/30 border border-red-700 rounded text-red-400">
                  <AlertCircle size={18} />
                  <span className="text-sm">{signupError}</span>
                </div>
              )}

              {signupSuccess && (
                <div className="flex items-center gap-2 mb-4 p-3 bg-green-900/30 border border-green-700 rounded text-green-400">
                  <CheckCircle size={18} />
                  <span className="text-sm">{signupSuccess}</span>
                </div>
              )}

              {/* Username */}
              <div className="mb-3">
                <label className="block text-slate-300 text-sm font-semibold mb-1">Username</label>
                <div className="flex items-center gap-2 bg-slate-700 rounded border border-slate-600 focus-within:border-blue-500 transition">
                  <User size={16} className="text-slate-500 ml-3" />
                  <input
                    type="text"
                    value={signupUsername}
                    onChange={(e) => { setSignupUsername(e.target.value); setUsernameTaken(false); }}
                    placeholder="Min. 3 characters"
                    className="flex-1 bg-transparent px-3 py-2 text-white placeholder-slate-500 outline-none text-sm"
                  />
                </div>
                {usernameTaken && <p className="text-xs text-red-400 mt-1">Username already taken</p>}
              </div>

              {/* Email */}
              <div className="mb-3">
                <label className="block text-slate-300 text-sm font-semibold mb-1">Email</label>
                <div className="flex items-center gap-2 bg-slate-700 rounded border border-slate-600 focus-within:border-blue-500 transition">
                  <Mail size={16} className="text-slate-500 ml-3" />
                  <input
                    type="email"
                    value={signupEmail}
                    onChange={(e) => { setSignupEmail(e.target.value); setEmailTaken(false); }}
                    placeholder="your@email.com"
                    className="flex-1 bg-transparent px-3 py-2 text-white placeholder-slate-500 outline-none text-sm"
                  />
                </div>
                {emailTaken && <p className="text-xs text-red-400 mt-1">Email already registered</p>}
              </div>

              {/* Phone Number */}
              <div className="mb-3">
                <label className="block text-slate-300 text-sm font-semibold mb-1">Phone Number</label>
                <div className="flex items-center gap-2 bg-slate-700 rounded border border-slate-600 focus-within:border-blue-500 transition">
                  <input
                    type="tel"
                    value={signupPhoneNumber}
                    onChange={(e) => setSignupPhoneNumber(e.target.value)}
                    placeholder="+1 555 555 5555"
                    className="flex-1 bg-transparent px-3 py-2 text-white placeholder-slate-500 outline-none text-sm"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="mb-3">
                <label className="block text-slate-300 text-sm font-semibold mb-1">Password</label>
                <div className="flex items-center gap-2 bg-slate-700 rounded border border-slate-600 focus-within:border-blue-500 transition">
                  <Lock size={16} className="text-slate-500 ml-3" />
                  <input
                    type={showSignupPassword ? 'text' : 'password'}
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                    className="flex-1 bg-transparent px-3 py-2 text-white placeholder-slate-500 outline-none text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignupPassword(!showSignupPassword)}
                    className="text-slate-500 hover:text-slate-300 pr-3"
                  >
                    {showSignupPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {signupPassword && (
                  <div className="mt-2">
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`h-1 flex-1 rounded ${getPasswordStrength(signupPassword).color}`}></div>
                      <span className="text-xs font-semibold text-slate-400">{getPasswordStrength(signupPassword).text}</span>
                    </div>
                    <p className="text-xs text-slate-500">Must include: Uppercase, lowercase, number, special char</p>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div className="mb-3">
                <label className="block text-slate-300 text-sm font-semibold mb-1">Confirm Password</label>
                <div className="flex items-center gap-2 bg-slate-700 rounded border border-slate-600 focus-within:border-blue-500 transition">
                  <Lock size={16} className="text-slate-500 ml-3" />
                  <input
                    type={showSignupConfirmPassword ? 'text' : 'password'}
                    value={signupConfirmPassword}
                    onChange={(e) => setSignupConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    className="flex-1 bg-transparent px-3 py-2 text-white placeholder-slate-500 outline-none text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignupConfirmPassword(!showSignupConfirmPassword)}
                    className="text-slate-500 hover:text-slate-300 pr-3"
                  >
                    {showSignupConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {signupPassword && signupConfirmPassword && signupPassword !== signupConfirmPassword && (
                  <p className="text-xs text-red-400 mt-1">Passwords do not match</p>
                )}
              </div>

              {/* Role & Department */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="block text-slate-300 text-xs font-semibold mb-1">Department</label>
                  <input
                    type="text"
                    value={signupDepartment}
                    onChange={(e) => setSignupDepartment(e.target.value)}
                    placeholder="e.g., IT, HR, Sales"
                    className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 text-xs font-semibold mb-1">Organization</label>
                  <input
                    type="text"
                    value={signupRole}
                    onChange={(e) => setSignupRole(e.target.value)}
                    placeholder="e.g., Company Name"
                    className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={signupLoading}
                className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-slate-600 text-white rounded font-semibold flex items-center justify-center gap-2 transition mb-3"
              >
                {signupLoading ? (
                  <>
                    <Loader size={18} className="animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  'Create Account'
                )}
              </button>

              <p className="text-sm text-slate-400 text-center">
                Already have an account? <button type="button" onClick={() => setActiveTab('login')} className="text-blue-400 hover:text-blue-300 font-semibold">Login</button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
