/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, Cleaner, Service } from "./types";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, ShieldCheck, Home, Calendar, HelpCircle, LogOut, Loader2,
  Lock, KeyRound, UserCheck, Shield, ChevronDown, CheckCircle2, AlertCircle, Phone
} from "lucide-react";

// Subcomponents
import RoleSwitcher from "./components/RoleSwitcher";
import LandingPage from "./components/LandingPage";
import BookingWizard from "./components/BookingWizard";
import ClientDashboard from "./components/ClientDashboard";
import CleanerDashboard from "./components/CleanerDashboard";
import AdminDashboard from "./components/AdminDashboard";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [cleaner, setCleaner] = useState<Cleaner | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  // Navigations
  const [currentView, setCurrentView] = useState<"home" | "booking" | "dashboard">("home");
  const [preselectedServiceId, setPreselectedServiceId] = useState<string | null>(null);

  // Authentication Modals
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register" | "forgot">("login");
  const [regRole, setRegRole] = useState<"client" | "cleaner">("client");

  // Auth inputs
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [registerForm, setRegisterForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    bio: "",
    hourlyRate: "450",
    location: "Kilimani",
    password: "",
    confirmPassword: ""
  });

  // Forgot Password fields
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotStep, setForgotStep] = useState<"email" | "reset">("email");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState("");

  // Google Sign In fields
  const [showGoogleChooser, setShowGoogleChooser] = useState(false);
  const [customGoogleEmail, setCustomGoogleEmail] = useState("");
  const [customGoogleName, setCustomGoogleName] = useState("");

  const [authError, setAuthError] = useState("");

  // Load app specifications and services
  useEffect(() => {
    fetch("/api/services")
      .then((res) => res.json())
      .then((data) => {
        setServices(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading services:", err);
        setLoading(false);
      });
  }, []);

  // Sync profile transitions on Role Switcher changes
  const handleProfileSwapped = (newUser: User, newCleanerProfile?: Cleaner | null) => {
    setUser(newUser);
    setCleaner(newCleanerProfile || null);
    
    // Jump to the dashboard if user is logged in
    if (newUser) {
      setCurrentView("dashboard");
    }
  };

  // Sign in actions
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setForgotSuccess("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setUser(data.user);
        setCleaner(data.cleaner);
        setShowAuthModal(false);
        setCurrentView("dashboard");
        setLoginPassword("");
      } else {
        setAuthError(data.error || "Login failed. Ensure credentials are correct.");
      }
    } catch (err) {
      setAuthError("Failed to connect to the login API.");
    }
  };

  // Registration actions
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setForgotSuccess("");

    if (registerForm.password !== registerForm.confirmPassword) {
      setAuthError("Passwords do not match. Please verify.");
      return;
    }

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: registerForm.fullName,
          email: registerForm.email,
          phone: registerForm.phone,
          role: regRole,
          bio: registerForm.bio,
          hourlyRate: Number(registerForm.hourlyRate),
          location: registerForm.location,
          password: registerForm.password
        })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setUser(data.user);
        setCleaner(data.cleaner);
        setShowAuthModal(false);
        setCurrentView("dashboard");
      } else {
        setAuthError(data.error || "Registration failed.");
      }
    } catch (err) {
      setAuthError("Failed to connect to registration server.");
    }
  };

  // Google Sign In Process
  const triggerGoogleSignIn = async (email: string, fullName: string) => {
    setAuthError("");
    try {
      const response = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, fullName }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setUser(data.user);
        setCleaner(data.cleaner);
        setShowAuthModal(false);
        setShowGoogleChooser(false);
        setCurrentView("dashboard");
      } else {
        setAuthError(data.error || "Failed to authenticate with Google.");
      }
    } catch (err) {
      setAuthError("Connection error during Google authentication.");
    }
  };

  // Forgot password verify email
  const handleForgotVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    try {
      const response = await fetch("/api/auth/forgot-password-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setForgotStep("reset");
        setAuthError("");
      } else {
        setAuthError(data.error || "Reset verification failed.");
      }
    } catch (err) {
      setAuthError("Connection error while searching profile.");
    }
  };

  // Set new password
  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    
    if (newPassword !== confirmNewPassword) {
      setAuthError("New passwords do not match.");
      return;
    }

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail, newPassword })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setForgotSuccess("Password updated successfully! Enter your new password to sign in.");
        setAuthMode("login");
        setForgotStep("email");
        setNewPassword("");
        setConfirmNewPassword("");
      } else {
        setAuthError(data.error || "Failed to update security password.");
      }
    } catch (err) {
      setAuthError("Connection error while setting new credentials.");
    }
  };

  // Immediate CTAs
  const handleBookNowTrigger = (serviceId?: string) => {
    if (serviceId) {
      setPreselectedServiceId(serviceId);
    }
    if (!user) {
      setAuthMode("login");
      setShowAuthModal(true);
      return;
    }
    setCurrentView("booking");
  };

  const handleBecomeCleanerTrigger = () => {
    setAuthMode("register");
    setRegRole("cleaner");
    setShowAuthModal(true);
  };

  const handleLogout = () => {
    setUser(null);
    setCleaner(null);
    setCurrentView("home");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col relative">
      
      {/* PROFESSIONAL APPLICATION SHIELD HEADER */}
      <header className="bg-slate-900/95 backdrop-blur-md text-white sticky top-0 z-40 border-b border-slate-800 shadow-sm px-4 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between h-16">
          
          {/* Logo with Kenya Flag Accents */}
          <button 
            onClick={() => setCurrentView("home")}
            className="flex items-center gap-2 text-white font-extrabold text-lg tracking-tight cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-slate-950 font-black relative overflow-hidden">
              CC
              <span className="absolute bottom-0 inset-x-0 h-1 bg-red-600 block"></span>
            </div>
            <span>Clean Connect</span>
            <span className="text-[10px] text-emerald-400 border border-emerald-400/20 px-1.5 py-0.5 rounded font-black hidden sm:inline-block">KES</span>
          </button>

          {/* Navigational Tabs */}
          <nav className="hidden md:flex items-center gap-1 text-xs font-semibold">
            <button
              onClick={() => setCurrentView("home")}
              className={`px-4 py-2 rounded-lg transition-colors cursor-pointer ${
                currentView === "home" ? "bg-slate-800 text-white" : "text-slate-300 hover:text-white"
              }`}
            >
              Home Directory
            </button>
            
            {user && user.role === "client" && (
              <>
                <button
                  onClick={() => setCurrentView("booking")}
                  className={`px-4 py-2 rounded-lg transition-colors cursor-pointer ${
                    currentView === "booking" ? "bg-slate-805 text-white bg-emerald-600 font-bold" : "text-slate-300 hover:text-white"
                  }`}
                >
                  Book New Clean
                </button>
                <button
                  onClick={() => setCurrentView("dashboard")}
                  className={`px-4 py-2 rounded-lg transition-colors cursor-pointer ${
                    currentView === "dashboard" ? "bg-slate-805 text-white font-bold" : "text-slate-300 hover:text-white"
                  }`}
                >
                  My Portal
                </button>
              </>
            )}

            {user && user.role === "cleaner" && (
              <button
                onClick={() => setCurrentView("dashboard")}
                className={`px-4 py-2 rounded-lg transition-colors cursor-pointer ${
                  currentView === "dashboard" ? "bg-slate-800 text-white font-bold text-blue-450" : "text-slate-300 hover:text-white"
                }`}
              >
                Specialist Portal
              </button>
            )}

            {user && user.role === "admin" && (
              <button
                onClick={() => setCurrentView("dashboard")}
                className={`px-4 py-2 rounded-lg transition-colors cursor-pointer ${
                  currentView === "dashboard" ? "bg-slate-800 text-white font-bold text-red-550" : "text-slate-300 hover:text-white"
                }`}
              >
                Platform Admin Suit
              </button>
            )}
          </nav>

          {/* Profile controls or register */}
          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <span className="text-xs font-bold text-white block leading-none">{user.fullName}</span>
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                    {user.role}
                  </span>
                </div>
                
                <img 
                  src={user.profilePhoto} 
                  className="w-8 h-8 rounded-full border border-[#3af529] object-cover" 
                  referrerPolicy="no-referrer"
                  alt="user avatar"
                />

                <button
                  onClick={handleLogout}
                  className="bg-slate-800 hover:bg-slate-700/80 p-2 rounded-lg transition-colors cursor-pointer"
                  title="Logout Session"
                >
                  <LogOut size={16} className="text-red-400" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setAuthMode("login");
                    setShowAuthModal(true);
                  }}
                  className="text-xs font-bold px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer text-slate-200 transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setAuthMode("register");
                    setRegRole("client");
                    setShowAuthModal(true);
                  }}
                  className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-colors shadow-sm"
                >
                  Book Now
                </button>
              </div>
            )}
          </div>

        </div>
      </header>

      {/* RENDER DYNAMIC CONTAINER BASED ON VIEW WITH ANIMATION */}
      <main className="flex-1">
        {loading ? (
          <div className="h-[80vh] flex flex-col justify-center items-center gap-3 text-slate-500 text-xs text-center font-mono">
            <Loader2 className="animate-spin text-emerald-500" size={24} />
            <span>Connecting safe Clean Connect sandboxed database...</span>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {currentView === "home" && (
              <motion.div
                key="landing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <LandingPage
                  services={services}
                  onBookNow={handleBookNowTrigger}
                  onBecomeCleaner={handleBecomeCleanerTrigger}
                />
              </motion.div>
            )}

            {currentView === "booking" && user && (
              <motion.div
                key="booking_wizard"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <BookingWizard
                  currentUser={user}
                  services={services}
                  initialServiceId={preselectedServiceId}
                  onBookingComplete={() => {
                    setPreselectedServiceId(null);
                    setCurrentView("dashboard");
                  }}
                />
              </motion.div>
            )}

            {currentView === "dashboard" && user && (
              <motion.div
                key="dashboard_layout"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                {user.role === "client" && (
                  <ClientDashboard
                    currentUser={user}
                    onNavigateToBooking={() => setCurrentView("booking")}
                  />
                )}
                {user.role === "cleaner" && cleaner && (
                  <CleanerDashboard
                    currentUser={user}
                    cleanerProfile={cleaner}
                  />
                )}
                {user.role === "admin" && (
                  <AdminDashboard />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </main>

      {/* EMBEDDED DEMO ROLE SWITCHER FOR HIGH- FIDELITY SIMULATIONS */}
      <RoleSwitcher currentUser={user} onUserChange={handleProfileSwapped} />

      {/* MODAL SHEET: SIGN IN / REGISTER FLOWS */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative text-slate-900 animate-slide-up max-h-[90vh] overflow-y-auto">
            
            {/* Close */}
            <button
              onClick={() => {
                setShowAuthModal(false);
                setAuthError("");
              }}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 block cursor-pointer text-xs"
            >
              Close x
            </button>

            {forgotSuccess && (
              <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 p-3.5 rounded-xl text-xs flex items-center gap-2 mb-4">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                <span>{forgotSuccess}</span>
              </div>
            )}

            {authError && (
              <div className="bg-red-50 text-red-700 border border-red-200 p-3.5 rounded-xl text-xs flex items-center gap-2 mb-4">
                <AlertCircle size={16} className="shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            {showGoogleChooser ? (
              <div className="space-y-4 py-2 animate-fade-in text-slate-800">
                <div className="text-center mb-6">
                  <div className="flex justify-center mb-2">
                    <svg className="w-8 h-8" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                  </div>
                  <h4 className="text-sm font-bold text-slate-800">Choose an account</h4>
                  <p className="text-slate-500 text-[11px]">to continue to Clean Connect Kenya</p>
                </div>

                <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                  {/* Option 1: Logged-in Dev account from metadata */}
                  <button
                    type="button"
                    onClick={() => triggerGoogleSignIn("stevomunyue2020@gmail.com", "Stevo Munyue")}
                    className="w-full flex items-center gap-3 p-3 bg-slate-50 hover:bg-slate-105 rounded-xl border border-slate-200 text-left transition-all cursor-pointer group"
                  >
                    <div className="w-8 h-8 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-xs ring-2 ring-emerald-100 transform transition group-hover:scale-105">
                      SM
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        Stevo Munyue
                        <span className="bg-emerald-100 text-emerald-800 text-[8px] font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider">Active</span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">stevomunyue2020@gmail.com</div>
                    </div>
                  </button>

                  {/* Option 2: Sharon Sandbox profile */}
                  <button
                    type="button"
                    onClick={() => triggerGoogleSignIn("sharon.wambui@cleanconnect.co.ke", "Sharon Wambui")}
                    className="w-full flex items-center gap-3 p-3 bg-slate-50 hover:bg-slate-105 rounded-xl border border-slate-200 text-left transition-all cursor-pointer group"
                  >
                    <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs ring-2 ring-blue-100 transform transition group-hover:scale-105">
                      SW
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-bold text-slate-900">Sharon Wambui</div>
                      <div className="text-[10px] text-slate-500 font-mono">sharon.wambui@cleanconnect.co.ke</div>
                    </div>
                  </button>

                  {/* Custom login options */}
                  <div className="border border-dashed border-slate-250 p-3 rounded-xl space-y-2 bg-slate-50/50 mt-1">
                    <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-wider">Type another Google Identity</span>
                    <input
                      type="text"
                      placeholder="Your Full Name (e.g. John Doe)"
                      value={customGoogleName}
                      onChange={(e) => setCustomGoogleName(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg p-2 text-[11px] focus:outline-none"
                    />
                    <input
                      type="email"
                      placeholder="your.email@gmail.com"
                      value={customGoogleEmail}
                      onChange={(e) => setCustomGoogleEmail(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg p-2 text-[11px] focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={!customGoogleEmail || !customGoogleName}
                      onClick={() => triggerGoogleSignIn(customGoogleEmail, customGoogleName)}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white py-1.5 rounded-lg text-xs font-bold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Authenticate Account
                    </button>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-400">
                  <span>Standard credentials sync</span>
                  <button
                    type="button"
                    onClick={() => setShowGoogleChooser(false)}
                    className="text-slate-600 hover:underline font-bold"
                  >
                    Back to Form
                  </button>
                </div>
              </div>
            ) : authMode === "login" ? (
              <div className="space-y-4">
                <div className="text-center mb-4">
                  <h3 className="text-xl font-extrabold text-slate-950">Welcome Back</h3>
                  <p className="text-slate-500 text-xs mt-1">Access the Kenya-focused cleaning marketplace</p>
                </div>

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Registered Email *</label>
                    <input
                      type="email"
                      required
                      placeholder="sharon.wambui@cleanconnect.co.ke"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:border-slate-800"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs font-bold text-slate-700">Account Password *</label>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode("forgot");
                          setForgotStep("email");
                          setAuthError("");
                          setForgotSuccess("");
                        }}
                        className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:border-slate-800"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-xl cursor-pointer text-xs transition-colors"
                  >
                    Verify Credentials & Sign In
                  </button>
                </form>

                {/* Google Sign In Option */}
                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-slate-200"></span>
                  </div>
                  <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-wider">
                    <span className="bg-white px-3 text-slate-400">or continue with</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowGoogleChooser(true)}
                  className="w-full flex items-center justify-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-700 transition-colors shadow-sm cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  Continue with Google
                </button>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center text-[10px] space-y-2 mt-4 text-slate-500">
                  <span className="font-extrabold block text-slate-700">📋 QUICK TESTING PROFILE SHORTCUTS</span>
                  <p className="leading-normal">To bypass passwords instantly, use the <strong>Demo Switcher</strong> pill in the bottom right context panel!</p>
                </div>

                <div className="text-center mt-4 border-t border-slate-100 pt-4 text-xs font-semibold">
                  <button
                    onClick={() => {
                      setAuthMode("register");
                      setAuthError("");
                      setForgotSuccess("");
                    }}
                    className="text-emerald-700 hover:underline cursor-pointer"
                  >
                    Create a vetted account instead
                  </button>
                </div>
              </div>
            ) : authMode === "register" ? (
              <div className="space-y-4">
                <div className="text-center mb-2">
                  <h3 className="text-xl font-extrabold text-slate-950 font-sans">Create Vetted Account</h3>
                  <p className="text-slate-500 text-xs mt-1">Join Kenya's secure escrow-backed marketplace</p>
                </div>

                <form onSubmit={handleRegisterSubmit} className="space-y-3">
                  <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
                    <button
                      type="button"
                      onClick={() => setRegRole("client")}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        regRole === "client" ? "bg-white text-emerald-800 shadow-xs" : "text-slate-500"
                      }`}
                    >
                      As Client
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRegRole("cleaner");
                        setRegisterForm({ ...registerForm, bio: "Professional vetted cleaner ready to organize spaces." });
                      }}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        regRole === "cleaner" ? "bg-white text-blue-800 shadow-xs" : "text-slate-500"
                      }`}
                    >
                      As Cleaner
                    </button>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Full Legal Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sharon Wambui"
                      value={registerForm.fullName}
                      onChange={(e) => setRegisterForm({ ...registerForm, fullName: e.target.value })}
                      className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-slate-850"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Email *</label>
                      <input
                        type="email"
                        required
                        placeholder="sharon@gmail.com"
                        value={registerForm.email}
                        onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                        className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Safaricom phone *</label>
                      <input
                        type="text"
                        required
                        maxLength={10}
                        placeholder="0711223344"
                        value={registerForm.phone}
                        onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                        className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Password *</label>
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={registerForm.password}
                        onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                        className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-slate-800"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Confirm Password *</label>
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={registerForm.confirmPassword}
                        onChange={(e) => setRegisterForm({ ...registerForm, confirmPassword: e.target.value })}
                        className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:outline-none focus:border-slate-800"
                      />
                    </div>
                  </div>

                  {regRole === "cleaner" && (
                    <div className="space-y-3 animate-fade-in border-t border-slate-100 pt-3 mt-3 text-slate-900">
                      <span className="text-[10px] text-blue-600 font-extrabold uppercase block tracking-wider">Vetting Application details</span>
                      
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1">Work Bio Details</label>
                        <textarea
                          value={registerForm.bio}
                          onChange={(e) => setRegisterForm({ ...registerForm, bio: e.target.value })}
                          className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:outline-none resize-none"
                          rows={1}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Hourly rate (KES)</label>
                          <input
                            type="number"
                            value={registerForm.hourlyRate}
                            onChange={(e) => setRegisterForm({ ...registerForm, hourlyRate: e.target.value })}
                            className="w-full border border-slate-200 rounded-lg p-2 text-xs focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-700 block mb-0.5">Location Base</label>
                          <select
                            value={registerForm.location}
                            onChange={(e) => setRegisterForm({ ...registerForm, location: e.target.value })}
                            className="w-full border border-slate-200 rounded-lg p-2 bg-white text-xs focus:outline-none"
                          >
                            <option value="Kilimani">Kilimani</option>
                            <option value="Westlands">Westlands</option>
                            <option value="Karen">Karen</option>
                            <option value="Kileleshwa">Kileleshwa</option>
                            <option value="Lavington">Lavington</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-xl cursor-pointer text-xs transition-colors"
                  >
                    Create Vetted Account
                  </button>
                </form>

                {/* Google Sign In Option */}
                <div className="relative my-3">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-slate-200"></span>
                  </div>
                  <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-wider">
                    <span className="bg-white px-3 text-slate-400">or join with</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowGoogleChooser(true)}
                  className="w-full flex items-center justify-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-700 transition-colors shadow-sm cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  Continue with Google
                </button>

                <div className="text-center mt-3 border-t border-slate-100 pt-3 text-xs font-semibold">
                  <button
                    onClick={() => {
                      setAuthMode("login");
                      setAuthError("");
                      setForgotSuccess("");
                    }}
                    className="text-emerald-700 hover:underline cursor-pointer"
                  >
                    Sign into existing profile
                  </button>
                </div>
              </div>
            ) : (
              /* Forgot password flow */
              <div className="space-y-4">
                <div className="text-center mb-4">
                  <h3 className="text-xl font-extrabold text-slate-950">Password Recovery</h3>
                  <p className="text-slate-500 text-xs mt-1">
                    {forgotStep === "email" ? "Enter your email to verify your database record" : "Set your secure new account credentials"}
                  </p>
                </div>

                {forgotStep === "email" ? (
                  <form onSubmit={handleForgotVerifySubmit} className="space-y-4">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Registered Account Email *</label>
                      <input
                        type="email"
                        required
                        placeholder="sharon.wambui@cleanconnect.co.ke"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        className="w-full border border-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:border-slate-800"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-xl cursor-pointer text-xs transition-colors"
                    >
                      Verify Email Address
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">New Account Password *</label>
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full border border-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:border-slate-800"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Confirm New Password *</label>
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        className="w-full border border-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:border-slate-800"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-emerald-700 hover:bg-emerald-650 text-white font-bold py-3 rounded-xl cursor-pointer text-xs transition-colors"
                    >
                      Update Password & Sign In
                    </button>
                  </form>
                )}

                <div className="text-center mt-4 border-t border-slate-100 pt-4 text-xs font-semibold">
                  <button
                    onClick={() => {
                      setAuthMode("login");
                      setForgotStep("email");
                      setAuthError("");
                    }}
                    className="text-slate-600 hover:underline cursor-pointer"
                  >
                    ← Back to Login Credentials
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="bg-slate-950 text-slate-500 py-6 border-t border-slate-900 px-4 md:px-8 text-center text-[11px] text-slate-400 font-medium">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>&copy; 2026 Clean Connect Kenya Limited • Escrow Payments Protected by M-Pesa. Standard regulatory background checks apply.</span>
          <div className="flex gap-4">
            <span className="hover:underline cursor-pointer">Terms of Service</span>
            <span className="hover:underline cursor-pointer">Privacy Charter</span>
            <span className="hover:underline cursor-pointer">Nairobi HQ</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
