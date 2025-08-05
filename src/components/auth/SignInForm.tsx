"use client";
import Checkbox from "@/components/form/input/Checkbox";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import { ChevronLeftIcon, EyeCloseIcon, EyeIcon } from "@/icons";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import { useLoginUserMutation, useVerifyOtpMutation } from "../../store/slices/authSlice";
import { useRouter } from "next/navigation";
import { saveUserData, saveInitialLoginData, isUserLoggedIn } from "../../utils/auth";

// TypeScript interfaces
interface LoginFormData {
  loginId: string;
  password: string;
}

interface OtpFormData {
  otpCode: string[];
}

// Toast component
const Toast = ({ message, type, isVisible, onClose }: { 
  message: string; 
  type: 'success' | 'error'; 
  isVisible: boolean; 
  onClose: () => void; 
}) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  const bgColor = type === 'success' ? 'bg-green-500' : 'bg-red-500';
  const icon = type === 'success' ? (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  ) : (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  );

  return (
    <div className={`fixed top-4 right-4 z-50 flex items-center p-4 rounded-lg shadow-lg text-white ${bgColor} transform transition-all duration-300 ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}`}>
      <div className="flex items-center space-x-3">
        {icon}
        <span className="font-medium">{message}</span>
        <button
          onClick={onClose}
          className="ml-4 text-white hover:text-gray-200 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default function SignInForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
  const [currentLoginId, setCurrentLoginId] = useState('');

  // Form data using interface
  const [loginFormData, setLoginFormData] = useState<LoginFormData>({
    loginId: '',
    password: ''
  });

  const [otpFormData, setOtpFormData] = useState<OtpFormData>({
    otpCode: ['', '', '', '', '', '']
  });

  // Toast states
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error';
    isVisible: boolean;
  }>({
    message: '',
    type: 'success',
    isVisible: false
  });

  // RTK Query hooks
  const [loginUser, { isLoading: isLoggingIn, isSuccess: isLoginSuccess, isError: isLoginError, error: loginError }] = useLoginUserMutation();
  const [verifyOtp, { isLoading: isVerifyingOtp, isSuccess: isOtpSuccess, isError: isOtpError, error: otpError }] = useVerifyOtpMutation();

  // Show toast function
  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({
      message,
      type,
      isVisible: true
    });
  };

  // Hide toast function
  const hideToast = () => {
    setToast(prev => ({ ...prev, isVisible: false }));
  };

  // Update login form data function
  const updateLoginFormData = (field: keyof LoginFormData, value: string) => {
    setLoginFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Update OTP form data function
  const updateOtpFormData = (field: keyof OtpFormData, value: string[]) => {
    setOtpFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Reset form data function
  const resetLoginFormData = () => {
    setLoginFormData({
      loginId: '',
      password: ''
    });
  };

  const resetOtpFormData = () => {
    setOtpFormData({
      otpCode: ['', '', '', '', '', '']
    });
  };

  // Handle OTP input change
  const handleOtpChange = (value: string, index: number) => {
    // Only allow numbers
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otpFormData.otpCode];
    newOtp[index] = value;
    updateOtpFormData('otpCode', newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      if (nextInput) {
        nextInput.focus();
      }
    }
  };

  // Handle key down events
  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Backspace' && !otpFormData.otpCode[index] && index > 0) {
      // Move to previous input on backspace if current is empty
      const prevInput = document.getElementById(`otp-input-${index - 1}`);
      if (prevInput) {
        prevInput.focus();
      }
    }
  };

  // Handle OTP verification success
  useEffect(() => {
    if (isOtpSuccess) {
      showToast('OTP verified successfully!', 'success');
      setIsOtpModalOpen(false);
      resetOtpFormData();
      resetLoginFormData();
      
      // Redirect to dashboard
      router.push('/');
    }
  }, [isOtpSuccess, router]);

  // Handle login success - save initial user data
  useEffect(() => {
    if (isLoginSuccess) {
      showToast('Login successful! Please enter OTP.', 'success');
      setIsOtpModalOpen(true);
      setCurrentLoginId(loginFormData.loginId);
      
      // Save initial login data to localStorage
      saveInitialLoginData(loginFormData.loginId);
    }
  }, [isLoginSuccess, loginFormData.loginId]);

  // Show error toasts
  useEffect(() => {
    if (isLoginError && loginError) {
      const errorMessage = getErrorMessage(loginError);
      showToast(errorMessage, 'error');
    }
  }, [isLoginError, loginError]);

  useEffect(() => {
    if (isOtpError && otpError) {
      const errorMessage = getErrorMessage(otpError);
      showToast(errorMessage, 'error');
    }
  }, [isOtpError, otpError]);

  // Helper function to get error message
  const getErrorMessage = (error: any) => {
    if (error?.data?.message) return error.data.message;
    if (error?.error) return error.error;
    if (error?.message) return error.message;
    return 'An error occurred';
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    console.log("login")
    
    if (!loginFormData.loginId.trim() || !loginFormData.password.trim()) {
      showToast('Please fill in all required fields', 'error');
      return;
    }

    try {
      await loginUser({
        loginId: loginFormData.loginId.trim(),
        password: loginFormData.password
      }).unwrap();
    } catch (error) {
      console.error('Failed to login:', error);
    }
  };

  const handleVerifyOtp = async () => {
    const otpString = otpFormData.otpCode.join('');
    if (otpString.length !== 6) {
      showToast('Please enter a valid 6-digit OTP', 'error');
      return;
    }

    try {
      console.log('Attempting to verify OTP with:', {
        loginId: currentLoginId,
        otpCode: otpString
      });

      const response = await verifyOtp({
        loginId: currentLoginId,
        otpCode: otpString
      }).unwrap();
      
      console.log('OTP verification successful:', response);
      
      // Save complete user data to localStorage after successful OTP verification
      const userData = {
        _id: response._id,
        name: response.name,
        email: response.email,
        phone: response.phone,
        role: response.role,
        loginId: currentLoginId,
        isLoggedIn: true,
        loginTime: new Date().toISOString()
      };
      saveUserData(userData);
    } catch (error: any) {
      console.error('Failed to verify OTP:', error);
      
      // Log detailed error information
      if (error?.data) {
        console.error('Error data:', error.data);
      }
      if (error?.status) {
        console.error('Error status:', error.status);
      }
      if (error?.error) {
        console.error('Error message:', error.error);
      }
      
      // Show user-friendly error message
      const errorMessage = getErrorMessage(error);
      showToast(errorMessage, 'error');
    }
  };

  const handleCloseOtpModal = () => {
    setIsOtpModalOpen(false);
    resetOtpFormData();
  };

  return (
    <div className="flex flex-col flex-1 lg:w-1/2 w-full">
      {/* Toast Notification */}
      <Toast 
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
        onClose={hideToast}
      />

      <div className="w-full max-w-md sm:pt-10 mx-auto mb-5">
        <Link
          href="/"
          className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon />
          Back to dashboard
        </Link>
      </div>
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div>
          <div className="mb-5 sm:mb-8">
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
              Sign In
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Enter your email and password to sign in!
            </p>
          </div>
          <div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5">
              <button className="inline-flex items-center justify-center gap-3 py-3 text-sm font-normal text-gray-700 transition-colors bg-gray-100 rounded-lg px-7 hover:bg-gray-200 hover:text-gray-800 dark:bg-white/5 dark:text-white/90 dark:hover:bg-white/10">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M18.7511 10.1944C18.7511 9.47495 18.6915 8.94995 18.5626 8.40552H10.1797V11.6527H15.1003C15.0011 12.4597 14.4654 13.675 13.2749 14.4916L13.2582 14.6003L15.9087 16.6126L16.0924 16.6305C17.7788 15.1041 18.7511 12.8583 18.7511 10.1944Z"
                    fill="#4285F4"
                  />
                  <path
                    d="M10.1788 18.75C12.5895 18.75 14.6133 17.9722 16.0915 16.6305L13.274 14.4916C12.5201 15.0068 11.5081 15.3666 10.1788 15.3666C7.81773 15.3666 5.81379 13.8402 5.09944 11.7305L4.99473 11.7392L2.23868 13.8295L2.20264 13.9277C3.67087 16.786 6.68674 18.75 10.1788 18.75Z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.10014 11.7305C4.91165 11.186 4.80257 10.6027 4.80257 9.99992C4.80257 9.3971 4.91165 8.81379 5.09022 8.26935L5.08523 8.1534L2.29464 6.02954L2.20333 6.0721C1.5982 7.25823 1.25098 8.5902 1.25098 9.99992C1.25098 11.4096 1.5982 12.7415 2.20333 13.9277L5.10014 11.7305Z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M10.1789 4.63331C11.8554 4.63331 12.9864 5.34303 13.6312 5.93612L16.1511 3.525C14.6035 2.11528 12.5895 1.25 10.1789 1.25C6.68676 1.25 3.67088 3.21387 2.20264 6.07218L5.08953 8.26943C5.81381 6.15972 7.81776 4.63331 10.1789 4.63331Z"
                    fill="#EB4335"
                  />
                </svg>
                Sign in with Google
              </button>
              <button className="inline-flex items-center justify-center gap-3 py-3 text-sm font-normal text-gray-700 transition-colors bg-gray-100 rounded-lg px-7 hover:bg-gray-200 hover:text-gray-800 dark:bg-white/5 dark:text-white/90 dark:hover:bg-white/10">
                <svg
                  width="21"
                  className="fill-current"
                  height="20"
                  viewBox="0 0 21 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M15.6705 1.875H18.4272L12.4047 8.75833L19.4897 18.125H13.9422L9.59717 12.4442L4.62554 18.125H1.86721L8.30887 10.7625L1.51221 1.875H7.20054L11.128 7.0675L15.6705 1.875ZM14.703 16.475H16.2305L6.37054 3.43833H4.73137L14.703 16.475Z" />
                </svg>
                Sign in with X
              </button>
            </div>
            <div className="relative py-3 sm:py-5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200 dark:border-gray-800"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="p-2 text-gray-400 bg-white dark:bg-gray-900 sm:px-5 sm:py-2">
                  Or
                </span>
              </div>
            </div>
            <form onSubmit={handleLogin}>
              <div className="space-y-6">
                <div>
                  <Label>
                    Email/Phone <span className="text-error-500">*</span>{" "}
                  </Label>
                  <Input 
                    placeholder="Enter your email or phone" 
                    type="text"
                    value={loginFormData.loginId}
                    onChange={(e) => updateLoginFormData('loginId', e.target.value)}
                  />
                </div>
                <div>
                  <Label>
                    Password <span className="text-error-500">*</span>{" "}
                  </Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={loginFormData.password}
                      onChange={(e) => updateLoginFormData('password', e.target.value)}
                    />
                    <span
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
                    >
                      {showPassword ? (
                        <EyeIcon className="fill-gray-500 dark:fill-gray-400" />
                      ) : (
                        <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400" />
                      )}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Checkbox checked={isChecked} onChange={setIsChecked} />
                    <span className="block font-normal text-gray-700 text-theme-sm dark:text-gray-400">
                      Keep me logged in
                    </span>
                  </div>
                  <Link
                    href="/reset-password"
                    className="text-sm text-brand-500 hover:text-brand-600 dark:text-brand-400"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div>
                  <Button 
                    className="w-full" 
                    size="sm"
                    type="submit"
                    disabled={isLoggingIn || !loginFormData.loginId.trim() || !loginFormData.password.trim()}
                  >
                    {isLoggingIn ? 'Signing in...' : 'Sign in'}
                  </Button>
                </div>
              </div>
            </form>

            <div className="mt-5">
              <p className="text-sm font-normal text-center text-gray-700 dark:text-gray-400 sm:text-start">
                Don&apos;t have an account? {""}
                <Link
                  href="/signup"
                  className="text-brand-500 hover:text-brand-600 dark:text-brand-400"
                >
                  Sign Up
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* OTP Verification Modal */}
      {isOtpModalOpen && (
        <>
          {/* Modal Backdrop */}
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={handleCloseOtpModal}
          ></div>
          
          {/* Modal Content */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md mx-auto">
              <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Enter OTP</h3>
                <button
                  onClick={handleCloseOtpModal}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="p-6">
                <div className="mb-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    Please enter the 6-digit OTP sent to your email/phone.
                  </p>
                  <div>
                    <Label>
                      6-digit OTP <span className="text-error-500">*</span>
                    </Label>
                    <div className="flex gap-2 justify-center mt-2">
                      {otpFormData.otpCode.map((digit, index) => (
                        <Input
                          key={index}
                          id={`otp-input-${index}`}
                          type="text"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => handleOtpChange(e.target.value, index)}
                          onKeyDown={(e) => handleKeyDown(e, index)}
                          className="text-center text-xl font-bold w-12 h-12"
                          pattern="[0-9]*"
                          inputMode="numeric"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 p-6 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={handleCloseOtpModal}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleVerifyOtp}
                  disabled={isVerifyingOtp || otpFormData.otpCode.join('').length !== 6}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isVerifyingOtp ? 'Verifying...' : 'Verify OTP'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
