'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Lock, Mail, User, ArrowLeft, ArrowRight, Eye, EyeOff, CheckCircle2, LogOut } from 'lucide-react';
import BrandLogo from '@/components/ui/BrandLogo';
import { useBooking } from '@/context/BookingContext';

function GoogleIcon() {
  return (
    <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function AuthFormsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') === 'signup' ? 'signup' : 'login';

  const { user, loginUser, logoutUser, addToast } = useBooking();

  const [mode, setMode] = useState(initialTab); // 'login' | 'signup'
  const [googlePromptOpen, setGooglePromptOpen] = useState(false);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);

  // Signup form state
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [showSignupPw, setShowSignupPw] = useState(false);

  // Google inline prompt state
  const [googleName, setGoogleName] = useState('');
  const [googleEmail, setGoogleEmail] = useState('');

  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Real-time inline validation checks
  const loginEmailValid = !loginEmail || emailRegex.test(loginEmail);
  const signupNameValid = !signupName || signupName.trim().length >= 2;
  const signupEmailValid = !signupEmail || emailRegex.test(signupEmail);
  const signupPwValid = !signupPassword || signupPassword.length >= 6;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!emailRegex.test(loginEmail) || !loginPassword) {
      setFormError('Please enter a valid email and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFormError(json.message || 'Invalid email or password.');
        return;
      }
      loginUser(json.data.name, json.data.email, json.data);
      router.push('/');
    } catch {
      setFormError('Unable to reach server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (signupName.trim().length < 2 || !emailRegex.test(signupEmail) || signupPassword.length < 6) {
      setFormError('Name (2+ chars), valid email, and password (6+ chars) are required.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: signupName.trim(),
          email: signupEmail.trim(),
          password: signupPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFormError(json.errors?.[0]?.message || json.message || 'Could not create account.');
        return;
      }
      loginUser(json.data.name, json.data.email, json.data);
      router.push('/');
    } catch {
      setFormError('Unable to reach server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (googleName.trim().length < 2 || !emailRegex.test(googleEmail)) {
      setFormError('Enter your name and Google email to continue.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: googleName.trim(), email: googleEmail.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFormError(json.message || 'Google sign-in failed.');
        return;
      }
      loginUser(json.data.name, json.data.email, json.data);
      router.push('/');
    } catch {
      setFormError('Unable to reach server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-dvh overflow-hidden bg-[var(--bg-page)] flex items-center justify-center px-4">
      <div className="w-full max-w-[420px]">
        <div className="mb-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--primary-blue)] hover:border-blue-200 shadow-xs transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>
        {user?.isLoggedIn ? (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[var(--border-subtle)] text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-[var(--primary-blue-light)] text-[var(--primary-blue)] flex items-center justify-center mx-auto font-black text-xl border border-blue-200">
              {user.name?.charAt(0)?.toUpperCase() || 'T'}
            </div>
            <div>
              <h2 className="text-lg font-black text-[var(--text-main)]">{user.name}</h2>
              <p className="text-xs text-[var(--text-secondary)]">{user.email}</p>
              <span className="inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full bg-[var(--primary-blue-light)] text-[var(--primary-blue)] text-[11px] font-bold">
                <CheckCircle2 className="w-3 h-3" />
                {user.membership || 'TravelGo Member'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/bookings"
                className="py-2 rounded-xl bg-[var(--primary-blue)] hover:bg-[var(--primary-blue-hover)] text-white text-xs font-bold transition-colors"
              >
                My Bookings
              </Link>
              <Link
                href="/"
                className="py-2 rounded-xl border border-[var(--border-subtle)] hover:bg-[#F8FAFC] text-[var(--text-main)] text-xs font-bold transition-colors"
              >
                Home
              </Link>
            </div>
            <button
              type="button"
              onClick={() => logoutUser()}
              className="w-full py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-[0_10px_30px_rgba(15,23,42,0.06)] border border-[var(--border-subtle)] space-y-4">
            {/* Compact Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BrandLogo size={28} />
                <div>
                  <h1 className="text-base font-black text-[var(--text-main)] leading-tight">
                    {googlePromptOpen
                      ? 'Continue with Google'
                      : mode === 'login'
                      ? 'Sign In to TravelGo'
                      : 'Create TravelGo Account'}
                  </h1>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Real-time account access &amp; trip sync
                  </p>
                </div>
              </div>
            </div>

            {/* Segmented Switcher: Login / Sign Up */}
            {!googlePromptOpen && (
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F8FAFC] border border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setFormError('');
                  }}
                  className={`py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    mode === 'login'
                      ? 'bg-[var(--primary-blue)] text-white shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setFormError('');
                  }}
                  className={`py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    mode === 'signup'
                      ? 'bg-[var(--primary-blue)] text-white shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-main)]'
                  }`}
                >
                  Sign Up
                </button>
              </div>
            )}

            {/* Inline Error Alert */}
            {formError && (
              <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold">
                {formError}
              </div>
            )}

            {/* Google Inline Form vs Login Form vs Sign Up Form */}
            {googlePromptOpen ? (
              <form onSubmit={handleGoogleSubmit} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-[var(--text-main)] mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={googleName}
                      onChange={(e) => setGoogleName(e.target.value)}
                      placeholder="Your name"
                      className="w-full pl-9 pr-3 py-2 text-xs bg-[#F8FAFC] border border-[var(--border-subtle)] rounded-xl focus:outline-none focus:border-[var(--primary-blue)] focus:bg-white"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[var(--text-main)] mb-1">
                    Google Email
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={googleEmail}
                      onChange={(e) => setGoogleEmail(e.target.value)}
                      placeholder="name@gmail.com"
                      className="w-full pl-9 pr-3 py-2 text-xs bg-[#F8FAFC] border border-[var(--border-subtle)] rounded-xl focus:outline-none focus:border-[var(--primary-blue)] focus:bg-white"
                      required
                    />
                  </div>
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setGooglePromptOpen(false);
                      setFormError('');
                    }}
                    className="flex-1 py-2.5 rounded-xl border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-main)] hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-[2] py-2.5 rounded-xl bg-[var(--primary-blue)] hover:bg-[var(--primary-blue-hover)] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-70"
                  >
                    <GoogleIcon />
                    <span>{loading ? 'Signing in...' : 'Continue'}</span>
                  </button>
                </div>
              </form>
            ) : mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-[var(--text-main)] mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={`w-full pl-9 pr-3 py-2 text-xs bg-[#F8FAFC] border rounded-xl focus:outline-none focus:bg-white ${
                        loginEmailValid
                          ? 'border-[var(--border-subtle)] focus:border-[var(--primary-blue)]'
                          : 'border-rose-400'
                      }`}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[var(--text-main)] mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showLoginPw ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-9 pr-9 py-2 text-xs bg-[#F8FAFC] border border-[var(--border-subtle)] rounded-xl focus:outline-none focus:border-[var(--primary-blue)] focus:bg-white"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPw(!showLoginPw)}
                      aria-label="Toggle password visibility"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-main)] cursor-pointer"
                    >
                      {showLoginPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-xl bg-[var(--primary-blue)] hover:bg-[var(--primary-blue-hover)] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer disabled:opacity-70"
                >
                  <span>{loading ? 'Signing In...' : 'Sign In'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignupSubmit} className="space-y-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-[var(--text-main)] mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={signupName}
                      onChange={(e) => setSignupName(e.target.value)}
                      placeholder="Enter your full name"
                      className={`w-full pl-9 pr-3 py-2 text-xs bg-[#F8FAFC] border rounded-xl focus:outline-none focus:bg-white ${
                        signupNameValid
                          ? 'border-[var(--border-subtle)] focus:border-[var(--primary-blue)]'
                          : 'border-rose-400'
                      }`}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[var(--text-main)] mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={`w-full pl-9 pr-3 py-2 text-xs bg-[#F8FAFC] border rounded-xl focus:outline-none focus:bg-white ${
                        signupEmailValid
                          ? 'border-[var(--border-subtle)] focus:border-[var(--primary-blue)]'
                          : 'border-rose-400'
                      }`}
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold text-[var(--text-main)]">
                      Password
                    </label>
                    <span className={`text-[10px] font-semibold ${signupPwValid ? 'text-[var(--text-secondary)]' : 'text-rose-600'}`}>
                      Min 6 characters
                    </span>
                  </div>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showSignupPw ? 'text' : 'password'}
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      placeholder="Create a password"
                      className={`w-full pl-9 pr-9 py-2 text-xs bg-[#F8FAFC] border rounded-xl focus:outline-none focus:bg-white ${
                        signupPwValid
                          ? 'border-[var(--border-subtle)] focus:border-[var(--primary-blue)]'
                          : 'border-rose-400'
                      }`}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignupPw(!showSignupPw)}
                      aria-label="Toggle password visibility"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-main)] cursor-pointer"
                    >
                      {showSignupPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-xl bg-[var(--primary-blue)] hover:bg-[var(--primary-blue-hover)] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer disabled:opacity-70"
                >
                  <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}

            {/* Divider + Continue with Google Button */}
            {!googlePromptOpen && (
              <>
                <div className="relative flex items-center py-0.5">
                  <div className="flex-grow border-t border-[var(--border-subtle)]"></div>
                  <span className="flex-shrink mx-3 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    or
                  </span>
                  <div className="flex-grow border-t border-[var(--border-subtle)]"></div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setGooglePromptOpen(true);
                    setFormError('');
                    addToast?.({ title: 'Google Sign-In', message: 'Enter your Google email to continue.', type: 'info' });
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[var(--border-subtle)] text-[var(--text-main)] text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <GoogleIcon />
                  <span>Continue with Google</span>
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="h-dvh flex items-center justify-center bg-[var(--bg-page)] text-xs text-[var(--text-secondary)]">
          Loading...
        </div>
      }
    >
      <AuthFormsContent />
    </Suspense>
  );
}
