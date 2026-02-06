"use client";
import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { GraduationCap, HelpCircle, Lock, Mail, ShieldCheck, AlertCircle, Clock } from "lucide-react";

interface LoginProps {
  onLogin: (user: {
    role: "student" | "instructor" | "admin";
    uniqueId: string;
  }) => void;
}

export function normalizeLoginId(loginId: string): string {
  return loginId.split("@")[0].toLowerCase();
}

export function isStudentLoginId(loginId: string): boolean {
  return /^[0-9]{4}[a-z]{2,4}[0-9]{3,4}$/i.test(loginId);
}

export function isFacultyAdvisorLoginId(loginId: string): boolean {
  return /^advisor[0-9]+$/i.test(loginId);
}

export function isInstructorLoginId(loginId: string): boolean {
  return /^ins[0-9]{3}$/i.test(loginId);
}

export function Login({ onLogin }: LoginProps) {
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [otpMode, setOtpMode] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes in seconds

  useEffect(() => {
    if (!otpSent || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setOtpSent(false);
          setOtp("");
          return 300;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [otpSent, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  async function handleOtpLogin() {
    setError("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loginId }),
      });

      if (!res.ok) {
        setError("Failed to send OTP. Please check your login ID.");
        return;
      }

      setOtpSent(true);
      setTimeLeft(300); // Reset timer to 5 minutes
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  async function verifyOtp() {
    setError("");
    setIsLoading(true);

    try {
      const normalizedLoginId = normalizeLoginId(loginId);
      const res = await fetch("/api/auth/otp/recv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loginId, otp }),
      });

      if (!res.ok) {
        setError("Invalid OTP. Please try again.");
        return;
      }

      sessionStorage.setItem("loginId", normalizedLoginId);
      const me = await fetch("/api/me").then((r) => r.json());

      if (isStudentLoginId(normalizedLoginId)) {
        window.location.href = `/students/${me.uuid}`;
      } else if (isFacultyAdvisorLoginId(normalizedLoginId)) {
        window.location.href = `/faculty_advisor/${me.uuid}`;
      } else if (isInstructorLoginId(normalizedLoginId)) {
        window.location.href = `/instructor/${me.uuid}`;
      } else {
        setError("Unknown user role");
      }
    } catch (err) {
      setError("Verification failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleMailLogin() {
    setError("");
    setIsLoading(true);

    try {
      const normalizedLoginId = normalizeLoginId(loginId);
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loginId, password }),
      });

      if (!res.ok) {
        setError("Invalid credentials. Please check your login ID and password.");
        return;
      }

      sessionStorage.setItem("loginId", normalizedLoginId);
      const me = await fetch("/api/me").then((r) => r.json());

      if (isStudentLoginId(normalizedLoginId)) {
        window.location.href = `/students/${me.uuid}`;
      } else if (isFacultyAdvisorLoginId(normalizedLoginId)) {
        window.location.href = `/faculty_advisor/${me.uuid}`;
      } else if (isInstructorLoginId(normalizedLoginId)) {
        window.location.href = `/instructor/${me.uuid}`;
      } else {
        setError("Unknown user role");
      }
    } catch (err) {
      setError("Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  function toggleAuthMode() {
    setOtpMode(!otpMode);
    setOtpSent(false);
    setOtp("");
    setPassword("");
    setError("");
    setTimeLeft(300);
  }

  function handleKeyPress(e: React.KeyboardEvent) {
    if (e.key === 'Enter') {
      if (otpMode && otpSent) {
        verifyOtp();
      } else if (otpMode) {
        handleOtpLogin();
      } else {
        handleMailLogin();
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex flex-col">
      {/* Header */}
      <header className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white px-6 py-4 shadow-lg backdrop-blur-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
              <GraduationCap className="size-7" />
            </div>
            <div>
              <span className="font-bold text-xl tracking-tight">AcadStack</span>
              <p className="text-xs text-teal-100">Academic Management System</p>
            </div>
          </div>
          <button className="flex items-center gap-2 text-sm hover:bg-white/20 px-4 py-2 rounded-lg transition-all duration-200 hover:scale-105">
            <HelpCircle className="size-4" />
            <span>Help</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-6xl flex flex-col lg:flex-row gap-16 items-center justify-center">
          {/* Left side - Login Form */}
          <div className="w-full max-w-md">
            <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-white/20 transition-all duration-300 hover:shadow-3xl">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-teal-500 to-emerald-500 rounded-full mb-4">
                  {otpMode ? (
                    <Mail className="size-8 text-white" />
                  ) : (
                    <Lock className="size-8 text-white" />
                  )}
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-1">
                  {otpMode ? "Login with OTP" : "Welcome Back"}
                </h2>
                <p className="text-sm text-slate-500">
                  {otpMode ? "Enter your login ID to receive an OTP" : "Enter your credentials to continue"}
                </p>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <label htmlFor="loginId" className="text-sm font-medium text-slate-700 flex items-center gap-2">
                    <ShieldCheck className="size-4 text-teal-600" />
                    Login ID
                  </label>
                  <Input
                    id="loginId"
                    type="text"
                    placeholder="e.g., 2021cs001 or ins001"
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="w-full h-11 border-slate-300 focus:border-teal-500 focus:ring-teal-500 transition-all"
                    disabled={isLoading}
                  />
                </div>

                {!otpMode && (
                  <div className="space-y-2">
                    <label htmlFor="password" className="text-sm font-medium text-slate-700 flex items-center gap-2">
                      <Lock className="size-4 text-teal-600" />
                      Password
                    </label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyPress={handleKeyPress}
                      className="w-full h-11 border-slate-300 focus:border-teal-500 focus:ring-teal-500 transition-all"
                      disabled={isLoading}
                    />
                  </div>
                )}

                {otpMode && otpSent && (
                  <div className="space-y-2">
                    <label htmlFor="otp" className="text-sm font-medium text-slate-700 flex items-center gap-2">
                      <Mail className="size-4 text-teal-600" />
                      OTP Code
                    </label>
                    <Input
                      id="otp"
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      onKeyPress={handleKeyPress}
                      className="w-full h-11 border-slate-300 focus:border-teal-500 focus:ring-teal-500 transition-all tracking-widest text-center text-lg"
                      maxLength={6}
                      disabled={isLoading}
                    />
                    <div className="flex items-center justify-between text-xs">
                      <p className="text-slate-500">Check your email for the OTP</p>
                      <div className="flex items-center gap-1.5 bg-gradient-to-r from-teal-50 to-emerald-50 px-3 py-1.5 rounded-full border border-teal-200">
                        <Clock className="size-3.5 text-teal-600 animate-pulse" />
                        <span className={`font-mono font-semibold ${timeLeft < 60 ? 'text-red-600' : 'text-teal-700'}`}>
                          {formatTime(timeLeft)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="border border-red-200 bg-red-50 rounded-lg p-4 flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                )}

                <div className="pt-2">
                  {!otpMode && (
                    <Button
                      onClick={handleMailLogin}
                      className="w-full h-11 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-[1.02]"
                      disabled={isLoading}
                    >
                      {isLoading ? "Signing in..." : "Sign In"}
                    </Button>
                  )}

                  {otpMode && !otpSent && (
                    <Button
                      onClick={handleOtpLogin}
                      className="w-full h-11 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-[1.02]"
                      disabled={isLoading}
                    >
                      {isLoading ? "Sending..." : "Send OTP"}
                    </Button>
                  )}

                  {otpMode && otpSent && (
                    <Button
                      onClick={verifyOtp}
                      className="w-full h-11 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-[1.02]"
                      disabled={isLoading}
                    >
                      {isLoading ? "Verifying..." : "Verify OTP"}
                    </Button>
                  )}
                </div>

                <div className="flex flex-col gap-3 pt-2 border-t border-slate-200">
                  <button
                    type="button"
                    className="text-sm text-teal-600 hover:text-teal-700 font-medium transition-colors text-center"
                  >
                    Forgot Password?
                  </button>
                  <button
                    onClick={toggleAuthMode}
                    type="button"
                    className="text-sm text-slate-600 hover:text-slate-800 font-medium transition-colors text-center flex items-center justify-center gap-2"
                  >
                    {otpMode ? (
                      <>
                        <Lock className="size-4" />
                        Login with Password
                      </>
                    ) : (
                      <>
                        <Mail className="size-4" />
                        Login with OTP
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right side - Tagline */}
          <div className="w-full max-w-lg text-center lg:text-left space-y-6">
            <div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-teal-700 to-emerald-700 bg-clip-text text-transparent mb-4 leading-tight">
                Academic Excellence, Simplified
              </h1>
              <p className="text-lg text-slate-600 leading-relaxed">
                A comprehensive system for managing academic information with ease and efficiency
              </p>
            </div>

            <div className="bg-white/60 backdrop-blur-md rounded-2xl p-6 border border-white/40 shadow-xl space-y-4">
              <h3 className="font-semibold text-slate-800 text-lg">Key Features</h3>
              <ul className="space-y-3 text-slate-600 text-sm">
                <li className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 bg-teal-500 rounded-full mt-2 flex-shrink-0"></div>
                  <span>Efficiently manage courses, programs, and enrollments</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 bg-teal-500 rounded-full mt-2 flex-shrink-0"></div>
                  <span>Track student and instructor data with precision</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 bg-teal-500 rounded-full mt-2 flex-shrink-0"></div>
                  <span>Generate actionable analytics for better decision-making</span>
                </li>
              </ul>
            </div>

            <p className="text-xs text-slate-500">
              By proceeding with the login you agree to the{" "}
              <a href="#" className="text-teal-600 hover:text-teal-700 underline font-medium">
                terms of use
              </a>{" "}
              and{" "}
              <a href="#" className="text-teal-600 hover:text-teal-700 underline font-medium">
                privacy policy
              </a>
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-center py-6 text-sm">
        <p>© 2026 AcadStack. All rights reserved.</p>
      </footer>
    </div>
  );
}