import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Wrench, AlertCircle, Mail } from 'lucide-react';
import GoogleAuth from './GoogleAuth';

const LoginForm: React.FC = () => {
  const { login, loginWithInvitation } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [isInvitationSignup, setIsInvitationSignup] = useState(false);
  const [invitationToken, setInvitationToken] = useState('');
  const [invitationData, setInvitationData] = useState<any>(null);
  const [resetEmail, setResetEmail] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  const [pendingVerification, setPendingVerification] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState('');
  const [signupData, setSignupData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'admin' as 'admin' | 'service_writer' | 'technician'
  });

  // Check for invitation token in URL
  React.useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const inviteToken = urlParams.get('invite');
    if (inviteToken) {
      setInvitationToken(inviteToken);
      setIsInvitationSignup(true);
      // In a real system, you would validate the token and get invitation details
      // For demo, we'll simulate this
      setInvitationData({
        name: 'Invited User',
        email: 'invited@example.com',
        role: 'service_writer'
      });
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const success = await login(email, password);
      if (!success) {
        setError('Invalid email or password');
      }
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInvitationSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (signupData.password !== signupData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (signupData.password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    try {
      const success = await loginWithInvitation(invitationToken, signupData.password);
      if (!success) {
        setError('Invalid or expired invitation link');
      }
    } catch (err) {
      setError('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const sendVerificationEmail = async (email: string, name: string) => {
    // Simulate sending verification email
    const subject = 'Verify Your Repair Shop Account';
    const body = `Dear ${name},

Thank you for creating your repair shop account!

To complete your registration and activate your account, please verify your email address by clicking the link below:

[Verify Email Address] (This would be a secure verification link in a real system)

If you didn't create this account, please ignore this email.

Best regards,
Repair Shop Management System`;

    const emailUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = emailUrl;
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (signupData.password !== signupData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (signupData.password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    try {
      // Send verification email instead of immediately creating account
      await sendVerificationEmail(signupData.email, signupData.name);
      
      setVerificationEmail(signupData.email);
      setPendingVerification(true);
      
      // Reset form
      setSignupData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'admin'
      });
    } catch (err) {
      setError('Failed to send verification email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerificationComplete = async () => {
    // In a real system, this would verify the token from the email link
    // For demo purposes, we'll simulate account creation
    setLoading(true);
    
    try {
      // Create a temporary user data object for account creation
      const userData = {
        name: 'New Shop Owner', // In real system, this would come from the verification token
        email: verificationEmail,
        password: 'password', // In real system, this would be hashed
        role: 'admin' as const
      };
      
      const success = await login(verificationEmail, 'password', userData);
      if (success) {
        setPendingVerification(false);
        setVerificationEmail('');
      } else {
        setError('Account creation failed. Please try again.');
      }
    } catch (err) {
      setError('Account creation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (userInfo: any) => {
    setError('');
    setLoading(true);

    try {
      if (showSignup || isInvitationSignup) {
        // Google Sign Up
        if (isInvitationSignup) {
          // Complete invitation signup with Google
          const success = await loginWithInvitation(invitationToken, 'google_auth', userInfo);
          if (!success) {
            setError('Invalid or expired invitation link');
          }
        } else {
          // Regular Google signup - send verification email
          await sendVerificationEmail(userInfo.email, userInfo.name);
          setVerificationEmail(userInfo.email);
          setPendingVerification(true);
          setSignupData({
            name: userInfo.name,
            email: userInfo.email,
            password: 'google_auth',
            confirmPassword: 'google_auth',
            role: 'admin'
          });
        }
      } else {
        // Google Sign In
        const success = await login(userInfo.email, 'google_auth', null, userInfo);
        if (!success) {
          setError('No account found with this Google account. Please sign up first.');
        }
      }
    } catch (err) {
      setError('Google authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = (error: any) => {
    console.error('Google Auth Error:', error);
    setError('Google authentication failed. Please try again.');
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Simulate sending reset email
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setResetMessage(`Password reset instructions have been sent to ${resetEmail}`);
      setResetEmail('');
      
      // Auto-hide message and return to login after 3 seconds
      setTimeout(() => {
        setShowForgotPassword(false);
        setResetMessage('');
      }, 3000);
    } catch (err) {
      setError('Failed to send reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Email verification pending screen
  if (pendingVerification) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex items-center justify-center p-2 sm:p-4">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-2xl shadow-xl p-4 sm:p-8">
            <div className="text-center mb-8">
              <div className="mx-auto h-12 w-12 sm:h-16 sm:w-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <Mail className="h-6 w-6 sm:h-8 sm:w-8 text-green-600" />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Check Your Email</h1>
              <p className="text-sm sm:text-base text-gray-600 mt-2">
                We've sent a verification link to your email address
              </p>
            </div>

            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center mb-2">
                <Mail className="h-5 w-5 text-blue-500 mr-2" />
                <span className="text-sm font-medium text-blue-900">Email sent to:</span>
              </div>
              <p className="text-blue-800 font-medium">{verificationEmail}</p>
            </div>

            <div className="space-y-4 text-sm text-gray-600 mb-6">
              <div className="flex items-start">
                <span className="text-blue-500 mr-2">1.</span>
                <span>Check your email inbox (and spam folder)</span>
              </div>
              <div className="flex items-start">
                <span className="text-blue-500 mr-2">2.</span>
                <span>Click the verification link in the email</span>
              </div>
              <div className="flex items-start">
                <span className="text-blue-500 mr-2">3.</span>
                <span>Your account will be activated automatically</span>
              </div>
            </div>

            {/* Demo Mode - Simulate Email Verification */}
            <div className="border-t pt-6">
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg mb-4">
                <p className="text-sm font-medium text-yellow-800 mb-2">Demo Mode</p>
                <p className="text-sm text-yellow-700">
                  In demo mode, click the button below to simulate email verification and complete account creation.
                </p>
              </div>
              
              <button
                onClick={handleVerificationComplete}
                disabled={loading}
                className="w-full bg-green-600 text-white py-2 sm:py-3 px-4 rounded-lg font-medium hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-base"
              >
                {loading ? 'Creating Account...' : 'Simulate Email Verification'}
              </button>
            </div>

            <div className="mt-6 text-center">
              <button
                onClick={() => {
                  setPendingVerification(false);
                  setVerificationEmail('');
                  setShowSignup(false);
                }}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                Back to sign in
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Invitation signup screen
  if (isInvitationSignup) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex items-center justify-center p-2 sm:p-4">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-2xl shadow-xl p-4 sm:p-8">
            <div className="text-center mb-8">
              <div className="mx-auto h-12 w-12 sm:h-16 sm:w-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <Mail className="h-6 w-6 sm:h-8 sm:w-8 text-green-600" />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Complete Your Registration</h1>
              <p className="text-sm sm:text-base text-gray-600 mt-2">
                You've been invited to join the repair shop team
              </p>
            </div>

            {error && (
              <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-red-50 border border-red-200 rounded-lg flex items-center">
                <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                <span className="text-red-700 text-sm">{error}</span>
              </div>
            )}

            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center mb-2">
                <Mail className="h-5 w-5 text-blue-500 mr-2" />
                <span className="text-sm font-medium text-blue-900">Invited as:</span>
              </div>
              <p className="text-blue-800 font-medium">{invitationData?.name}</p>
              <p className="text-blue-700 text-sm">{invitationData?.email}</p>
              <p className="text-blue-600 text-sm capitalize">{invitationData?.role?.replace('_', ' ')}</p>
            </div>

            <form onSubmit={handleInvitationSignup} className="space-y-4 sm:space-y-6">
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                  Create Password *
                </label>
                <input
                  id="password"
                  type="password"
                  value={signupData.password}
                  onChange={(e) => setSignupData({...signupData, password: e.target.value})}
                  className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors text-base"
                  placeholder="Enter your password"
                  required
                />
              </div>

              <div>
                <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password *
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  value={signupData.confirmPassword}
                  onChange={(e) => setSignupData({...signupData, confirmPassword: e.target.value})}
                  className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors text-base"
                  placeholder="Confirm your password"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-green-600 text-white py-2 sm:py-3 px-4 rounded-lg font-medium hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-base"
              >
                {loading ? 'Creating Account...' : 'Complete Registration'}
              </button>
            </form>

            {/* Google Auth for Invitation Signup */}
            {true && (
              <div className="mt-4">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">Or</span>
                  </div>
                </div>
                <div className="mt-4">
                  <GoogleAuth
                    onSuccess={handleGoogleSuccess}
                    onError={handleGoogleError}
                    text="Complete registration with Google"
                    disabled={loading}
                  />
                </div>
              </div>
            )}

            <div className="mt-6 text-center">
              <button
                onClick={() => {
                  setIsInvitationSignup(false);
                  setInvitationToken('');
                  setInvitationData(null);
                  // Clear URL parameters
                  window.history.replaceState({}, document.title, window.location.pathname);
                }}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                Back to regular login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex items-center justify-center p-2 sm:p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-4 sm:p-8">
          <div className="text-center mb-8">
            <div className="mx-auto h-12 w-12 sm:h-16 sm:w-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <Wrench className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Repair Shop Manager</h1>
            <p className="text-sm sm:text-base text-gray-600 mt-2">
              {showSignup ? 'Create your account' : 
               showForgotPassword ? 'Reset your password' : 'Sign in to your account'}
            </p>
          </div>

          {error && (
            <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-red-50 border border-red-200 rounded-lg flex items-center">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
              <span className="text-red-700 text-sm">{error}</span>
            </div>
          )}

          {resetMessage && (
            <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-green-50 border border-green-200 rounded-lg flex items-center">
              <Mail className="h-5 w-5 text-green-500 mr-2" />
              <span className="text-green-700 text-sm">{resetMessage}</span>
            </div>
          )}

          {showForgotPassword ? (
            <form onSubmit={handleForgotPassword} className="space-y-4 sm:space-y-6">
              <div>
                <label htmlFor="reset-email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  id="reset-email"
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors text-base"
                  placeholder="Enter your email address"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-2 sm:py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-base"
              >
                {loading ? 'Sending Reset Email...' : 'Send Reset Email'}
              </button>
            </form>
          ) : showSignup ? (
            <form onSubmit={handleSignup} className="space-y-4 sm:space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  value={signupData.name}
                  onChange={(e) => setSignupData({...signupData, name: e.target.value})}
                  className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors text-base"
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div>
                <label htmlFor="signup-email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  id="signup-email"
                  type="email"
                  value={signupData.email}
                  onChange={(e) => setSignupData({...signupData, email: e.target.value})}
                  className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors text-base"
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div>
                <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
                  Account Type
                </label>
                <div className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-gray-300 rounded-lg bg-gray-50 text-base">
                  <span className="text-gray-700 font-medium">Shop Administrator</span>
                  <p className="text-sm text-gray-600 mt-1">
                    You will be the main administrator for your repair shop. You can add other users after creating your account.
                  </p>
                </div>
              </div>

              <div>
                <label htmlFor="signup-password" className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <input
                  id="signup-password"
                  type="password"
                  value={signupData.password}
                  onChange={(e) => setSignupData({...signupData, password: e.target.value})}
                  className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors text-base"
                  placeholder="Enter your password"
                  required
                />
              </div>

              <div>
                <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  value={signupData.confirmPassword}
                  onChange={(e) => setSignupData({...signupData, confirmPassword: e.target.value})}
                  className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors text-base"
                  placeholder="Confirm your password"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-2 sm:py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-base"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          ) : (
            <>
            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors text-base"
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 sm:px-4 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors text-base"
                  placeholder="Enter your password"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-2 sm:py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-base"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            {/* Google Sign In */}
            {true && (
              <div className="mt-4">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">Or</span>
                  </div>
                </div>
                <div className="mt-4">
                  <GoogleAuth
                    onSuccess={handleGoogleSuccess}
                    onError={handleGoogleError}
                    text="Sign in with Google"
                    disabled={loading}
                  />
                </div>
              </div>
            )}

            <div className="mt-4 text-center">
              <button
                onClick={() => {
                  setShowForgotPassword(true);
                  setError('');
                }}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                Forgot your password?
              </button>
            </div>
            </>
          )}

          {/* Google Auth for Signup */}
          {showSignup && !showForgotPassword && (
            true && (
              <div className="mt-4">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">Or</span>
                  </div>
                </div>
                <div className="mt-4">
                  <GoogleAuth
                    onSuccess={handleGoogleSuccess}
                    onError={handleGoogleError}
                    text="Sign up with Google"
                    disabled={loading}
                  />
                </div>
              </div>
            )
          )}

          <div className="mt-6 text-center">
            <button
              onClick={() => {
                if (showForgotPassword) {
                  setShowForgotPassword(false);
                } else {
                  setShowSignup(!showSignup);
                }
                setError('');
                setResetMessage('');
                setPendingVerification(false);
                setVerificationEmail('');
              }}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              {showForgotPassword ? 'Back to sign in' :
               showSignup ? 'Already have an account? Sign in' : 'New to the system? Create account'}
            </button>
          </div>

          {!showSignup && !showForgotPassword && (
            <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-gray-200">
              <div className="text-sm text-gray-600">
                <p className="font-medium mb-2">Demo Credentials:</p>
                <div className="space-y-1 sm:space-y-2 text-xs bg-gray-50 p-2 sm:p-3 rounded-lg">
                  <div className="flex justify-between">
                    <span className="font-semibold text-red-600">Admin:</span>
                    <span className="text-right">admin@repairshop.com</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-blue-600">Service Writer:</span>
                    <span className="text-right">writer@repairshop.com</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-green-600">Technician:</span>
                    <span className="text-right">tech@repairshop.com</span>
                  </div>
                  <div className="text-center mt-2 pt-2 border-t border-gray-200">
                    <span className="text-gray-500">Password: password</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginForm;