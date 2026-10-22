import React, { useState, useContext, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { SvgIcons } from './SvgIcons';
import { Zap, Phone, ShieldCheck, ArrowLeft, RefreshCw, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const { login } = useContext(AppContext);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [step, setStep] = useState(1); // 1: Phone number, 2: OTP verify
  const [otpInput, setOtpInput] = useState(['', '', '', '']);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [showDemoSms, setShowDemoSms] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [countdown, setCountdown] = useState(30);

  // Phone validation
  const isPhoneValid = /^[6-9]\d{9}$/.test(phoneNumber);

  // Countdown timer for Resend OTP
  useEffect(() => {
    let interval = null;
    if (step === 2 && countdown > 0) {
      interval = setInterval(() => {
        setCountdown(prev => prev - 1);
      }, 1000);
    } else if (countdown === 0) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [step, countdown]);

  const handleSendOtp = (e) => {
    e.preventDefault();
    if (!isPhoneValid) {
      setErrorText('Please enter a valid 10-digit mobile number');
      return;
    }
    
    setErrorText('');
    fetch('/api/auth/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: phoneNumber }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.devOtp) {
          setGeneratedOtp(data.devOtp);
          setShowDemoSms(true);
        } else {
          setGeneratedOtp('1234');
        }
        setStep(2);
        setCountdown(30);
      })
      .catch(() => {
        const mockOtp = Math.floor(1000 + Math.random() * 9000).toString();
        setGeneratedOtp(mockOtp);
        setStep(2);
        setCountdown(30);
        setShowDemoSms(true);
      });
  };

  const handleOtpChange = (index, value) => {
    if (isNaN(value)) return;
    
    const newOtpInput = [...otpInput];
    newOtpInput[index] = value.substring(value.length - 1);
    setOtpInput(newOtpInput);

    // Auto-focus next box
    if (value && index < 3) {
      const nextInput = document.getElementById(`otp-box-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    // Backspace focus previous
    if (e.key === 'Backspace' && !otpInput[index] && index > 0) {
      const prevInput = document.getElementById(`otp-box-${index - 1}`);
      if (prevInput) {
        prevInput.focus();
        const newOtpInput = [...otpInput];
        newOtpInput[index - 1] = '';
        setOtpInput(newOtpInput);
      }
    }
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    const enteredOtp = otpInput.join('');
    
    if (enteredOtp.length < 4) {
      setErrorText('Please enter all 4 digits');
      return;
    }

    fetch('/api/auth/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: phoneNumber, otp: enteredOtp }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.token) {
          try {
            localStorage.setItem('homefast_token', data.token);
          } catch (_) {}
          login(phoneNumber, data.token, data.user);
        } else {
          setErrorText(data.error || 'Incorrect OTP. Try again.');
        }
      })
      .catch(() => {
        if (enteredOtp === generatedOtp || enteredOtp === '1234') {
          login(phoneNumber);
        } else {
          setErrorText('Incorrect OTP. Try again or check the SMS notification.');
        }
      });
  };

  const handleResendOtp = () => {
    const mockOtp = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(mockOtp);
    setOtpInput(['', '', '', '']);
    setErrorText('');
    setCountdown(30);
    setShowDemoSms(true);
    
    setTimeout(() => {
      setShowDemoSms(false);
    }, 12000);
    
    const firstInput = document.getElementById('otp-box-0');
    if (firstInput) firstInput.focus();
  };

  return (
    <div className="login-page-container">
      {/* Demo SMS Banner Overlay */}
      {showDemoSms && (
        <div className="demo-sms-banner animate-slide-down">
          <div className="sms-header">
            <span className="sms-app-title">💬 MESSAGES • NOW</span>
            <button className="sms-close" onClick={() => setShowDemoSms(false)}>×</button>
          </div>
          <p className="sms-text">
            Your verification code for <strong>HomeFast</strong> is <strong>{generatedOtp}</strong>. Valid for 5 minutes. Do not share this OTP.
          </p>
        </div>
      )}

      <div className="login-card">
        {/* Logo and Tagline */}
        <div className="login-brand-wrapper">
          <div className="login-logo">
            <Zap className="fill-yellow text-black animate-pulse" size={24} />
            <span className="logo-txt">Home<span className="green-txt">Fast</span></span>
          </div>
          <div className="express-pill">59 MINUTES DELIVERY</div>
          <h2>India's first instant Hardware & Sanitary store</h2>
        </div>

        {/* Step 1: Phone input */}
        {step === 1 ? (
          <form onSubmit={handleSendOtp} className="login-form">
            <h3 className="form-title">Login or Signup</h3>
            <p className="form-sub">Enter your phone number to receive a secure login OTP</p>
            
            <div className="phone-input-wrap">
              <span className="phone-prefix">+91</span>
              <input
                type="tel"
                placeholder="Enter 10-digit mobile number"
                value={phoneNumber}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '');
                  if (val.length <= 10) setPhoneNumber(val);
                }}
                autoFocus
                className="phone-form-input"
              />
            </div>

            {errorText && (
              <div className="form-error">
                <AlertCircle size={14} />
                <span>{errorText}</span>
              </div>
            )}

            <button 
              type="submit" 
              className={`login-submit-btn ${isPhoneValid ? 'active' : ''}`}
              disabled={!isPhoneValid}
            >
              Continue
            </button>

            <div className="security-notice">
              <ShieldCheck size={14} className="text-slate-400" />
              <span>Your personal details are safe with us</span>
            </div>
          </form>
        ) : (
          /* Step 2: OTP verification */
          <form onSubmit={handleVerifyOtp} className="login-form">
            <button 
              type="button" 
              className="login-back-btn" 
              onClick={() => {
                setStep(1);
                setOtpInput(['', '', '', '']);
                setErrorText('');
              }}
            >
              <ArrowLeft size={16} />
              <span>Back</span>
            </button>

            <h3 className="form-title">Verify Mobile Number</h3>
            <p className="form-sub">OTP sent to <strong>+91 {phoneNumber}</strong></p>

            <div className="otp-inputs-row">
              {otpInput.map((val, idx) => (
                <input
                  key={idx}
                  id={`otp-box-${idx}`}
                  type="text"
                  maxLength={1}
                  value={val}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  autoFocus={idx === 0}
                  className="otp-digit-box"
                />
              ))}
            </div>

            {errorText && (
              <div className="form-error">
                <AlertCircle size={14} />
                <span>{errorText}</span>
              </div>
            )}

            <button 
              type="submit" 
              className="login-submit-btn active"
            >
              Verify OTP
            </button>

            <div className="resend-otp-wrap">
              {countdown > 0 ? (
                <span className="resend-countdown">Resend OTP in {countdown}s</span>
              ) : (
                <button type="button" className="resend-btn" onClick={handleResendOtp}>
                  <RefreshCw size={12} />
                  <span>Resend OTP</span>
                </button>
              )}
            </div>
          </form>
        )}

        {/* Categories preview visual cards */}
        <div className="login-features-grid">
          <div className="feature-item">
            <div className="feature-icon font-bold">🔨</div>
            <span>Hardware</span>
          </div>
          <div className="feature-item">
            <div className="feature-icon font-bold">🚰</div>
            <span>Sanitary</span>
          </div>
          <div className="feature-item">
            <div className="feature-icon font-bold">🪵</div>
            <span>Plywood</span>
          </div>
        </div>

      </div>
    </div>
  );
}
