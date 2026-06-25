/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, Cleaner, Booking, Earning, Review } from "../types";
import { 
  Sparkles, Check, CheckCircle2, Navigation, AlertCircle, 
  TrendingUp, Star, MapPin, Power, MessageSquare, DollarSign, RefreshCw, Settings
} from "lucide-react";

interface CleanerDashboardProps {
  currentUser: User;
  cleanerProfile: Cleaner;
}

export default function CleanerDashboard({ currentUser, cleanerProfile }: CleanerDashboardProps) {
  const [profile, setProfile] = useState<Cleaner>(cleanerProfile);
  const [jobs, setJobs] = useState<any[]>([]);
  const [earnings, setEarnings] = useState<Earning[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  // Sync state if cleaner profile prop changes (e.g. from role switcher)
  useEffect(() => {
    if (cleanerProfile) {
      setProfile(cleanerProfile);
    }
  }, [cleanerProfile]);

  // Profile Form States
  const [bioText, setBioText] = useState("");
  const [rateVal, setRateVal] = useState(450);
  const [locVal, setLocVal] = useState("Kilimani");

  useEffect(() => {
    if (profile) {
      setBioText(profile.bio || "");
      setRateVal(profile.hourlyRate || 450);
      setLocVal(profile.location || "Kilimani");
    }
  }, [profile]);

  // Load cleaner metrics & jobs
  const fetchCleanerData = async () => {
    try {
      setLoading(true);
      // Fetch bookings list and filter cleaner's jobs
      const resBookings = await fetch("/api/bookings");
      const listBookings = await resBookings.json();
      const cleanerJobs = listBookings.filter((b: any) => b.cleanerId === profile.cleanerId);
      setJobs(cleanerJobs);

      // Fetch earnings logs
      const resEarnings = await fetch("/api/earnings");
      const listEarnings = await resEarnings.json();
      setEarnings(listEarnings.filter((e: any) => e.cleanerId === profile.cleanerId));

      // Fetch reviews
      const resReviews = await fetch("/api/reviews");
      const listReviews = await resReviews.json();
      setReviews(listReviews.filter((r: any) => r.revieweeId === profile.cleanerId));

      // Refresh cleaner profile details
      const resCleaners = await fetch("/api/cleaners");
      const listCleaners = await resCleaners.json();
      const currentPrf = listCleaners.find((c: any) => c.cleanerId === profile.cleanerId);
      if (currentPrf) {
        setProfile(currentPrf);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile.cleanerId) {
      fetchCleanerData();
    }
  }, [currentUser, profile.cleanerId]);

  // Toggle availability state
  const handleToggleAvailability = async () => {
    const nextState = !profile.isAvailable;
    try {
      const response = await fetch(`/api/cleaners/${profile.cleanerId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAvailable: nextState })
      });
      const data = await response.json();
      if (data.success) {
        setProfile(data.cleaner);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Update bio or rates values
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch(`/api/cleaners/${profile.cleanerId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bio: bioText,
          hourlyRate: Number(rateVal),
          location: locVal
        })
      });
      const data = await response.json();
      if (data.success) {
        setProfile(data.cleaner);
        alert("Your profile settings have been updated successfully!");
        fetchCleanerData();
      } else {
        alert("Failed to update profile details.");
      }
    } catch (e) {
      console.error(e);
      alert("Error occurred while updating profile.");
    }
  };

  // Status trigger advancements
  const handleAdvanceJobStatus = async (bookingId: string, currentStatus: Booking["status"]) => {
    let nextStatus: Booking["status"] = "assigned";
    if (currentStatus === "assigned") nextStatus = "en_route";
    else if (currentStatus === "en_route") nextStatus = "cleaning";
    else if (currentStatus === "cleaning") nextStatus = "completed";

    try {
      const response = await fetch(`/api/bookings/${bookingId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus })
      });
      const data = await response.json();
      if (data.success) {
        fetchCleanerData(); // Refresh metrics, allocations & earnings record after status change
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Dynamic calculations of sub-earnings
  const evaluateEarnings = () => {
    const now = new Date();
    const oneDay = 24 * 60 * 60 * 1000;
    const sevenDays = 7 * oneDay;
    const thirtyDays = 30 * oneDay;

    let daily = 0;
    let weekly = 0;
    let monthly = 0;
    let total = 0;

    earnings.forEach((e) => {
      const earnDate = new Date(e.createdAt);
      const diffStr = now.getTime() - earnDate.getTime();

      total += e.netAmount;
      if (diffStr <= oneDay) daily += e.netAmount;
      if (diffStr <= sevenDays) weekly += e.netAmount;
      if (diffStr <= thirtyDays) monthly += e.netAmount;
    });

    return { daily, weekly, monthly, total };
  };

  const sums = evaluateEarnings();

  const activeWorkerJob = jobs.find(j => j.status !== "completed" && j.status !== "cancelled");
  const pastCompletedJobs = jobs.filter(j => j.status === "completed");

  const getStatusActionLabel = (status: Booking["status"]) => {
    switch (status) {
      case "assigned":
        return { label: "Mark: En Route 🚀", style: "bg-purple-600 hover:bg-purple-500 text-white" };
      case "en_route":
        return { label: "Mark: Begin Cleaning 🧹", style: "bg-teal-600 hover:bg-teal-500 text-white" };
      case "cleaning":
        return { label: "Complete Job ✅", style: "bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold" };
      default:
        return { label: "Done", style: "bg-slate-350" };
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 md:px-8 space-y-10 bg-slate-50 min-h-screen font-sans">
      
      {/* Portals status Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6 w-full">
        <div>
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">Specialist Portal</span>
            
            {profile.verificationStatus === "approved" ? (
              <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide flex items-center gap-1">
                <Check size={11} className="stroke-[3]" /> Vetted Account
              </span>
            ) : (
              <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide flex items-center gap-1">
                <AlertCircle size={11} /> Pending Admin Verification
              </span>
            )}
          </div>
          
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Pro: {currentUser.fullName}</h2>
          <p className="text-slate-500 text-xs mt-0.5">Toggle availabilities, manage active booking stages, and track earnings.</p>
        </div>

        {/* Available offline switches toggle */}
        <div className="flex items-center gap-4 bg-white border border-slate-200 p-4 rounded-2xl shadow-sm self-start">
          <div className="flex flex-col gap-0.5 text-slate-800 text-left">
            <span className="text-[10px] uppercase font-bold text-slate-400">Cleaner Status</span>
            <span className="text-xs font-bold text-slate-900">
              {profile.isAvailable ? "Available (Online)" : "Offline"}
            </span>
          </div>

          <button
            onClick={handleToggleAvailability}
            disabled={profile.verificationStatus !== "approved"}
            className={`w-12 h-6 rounded-full p-0.5 transition-colors cursor-pointer flex items-center ${
              profile.isAvailable ? "bg-emerald-500 justify-end" : "bg-slate-350 justify-start"
            }`}
          >
            <span className="w-5 h-5 bg-white rounded-full shadow block"></span>
          </button>
        </div>
      </div>

      {profile.verificationStatus !== "approved" && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-3xl p-6 text-slate-900 flex flex-col sm:flex-row items-center gap-4 max-w-2xl mx-auto">
          <AlertCircle className="w-10 h-10 text-amber-500 shrink-0" />
          <div className="space-y-1">
            <h4 className="text-sm font-extrabold">Account Pending Administrative Clearance</h4>
            <p className="text-xs text-slate-600 leading-relaxed">Your submitted Police clearances and certifications are currently in our admin audit queue. Click the floating Demo Switcher at the bottom right, select "Play as Admin_1", and click "Approve" on your profile to verify yourself instantly.</p>
          </div>
        </div>
      )}

      {profile.verificationStatus === "approved" && (
        <div className="space-y-10">
          
          {/* Dashboard Stats Panel */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Assigned Active Jobs</span>
              <div className="text-2xl font-black text-slate-900 mt-1">{jobs.filter(j=>j.status !== "completed" && j.status !== "cancelled").length} jobs</div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Completed Volume</span>
              <div className="text-2xl font-black text-slate-900 mt-1">{profile.totalJobs} finished</div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Vetted Stars Avg</span>
              <div className="text-2xl font-black text-amber-500 mt-1 flex items-center gap-1">{profile.rating} <Star size={18} className="fill-amber-500 text-amber-500" /></div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Accumulated Net KES</span>
              <div className="text-2xl font-black text-emerald-600 mt-1">KES {sums.total.toLocaleString()}</div>
            </div>
          </div>

          {/* ACTIVE ASSIGNED JOB TIMELINE MANAGER */}
          {activeWorkerJob ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                  <span className="bg-blue-50 text-blue-700 px-3 py-0.5 rounded-full text-[10px] font-bold">Active Assignment Workspace</span>
                  <h3 className="text-lg font-bold text-slate-900 mt-1.5">{activeWorkerJob.serviceName}</h3>
                  <p className="text-slate-500 text-[11px] mt-0.5 flex items-center gap-1.5"><MapPin size={12} /> Area: <span className="font-bold text-slate-900">{activeWorkerJob.address}</span></p>
                </div>

                <div className="self-start md:self-center">
                  <div className="text-xs text-slate-400 mb-1 font-medium">Billing Details: <strong className="text-slate-900 font-bold">KES {activeWorkerJob.totalPrice.toLocaleString()}</strong></div>
                  
                  {/* Status update buttons */}
                  {activeWorkerJob.status !== "completed" && (
                    <button
                      onClick={() => handleAdvanceJobStatus(activeWorkerJob.bookingId, activeWorkerJob.status)}
                      className={`px-5 py-2.5 rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer ${
                        getStatusActionLabel(activeWorkerJob.status).style
                      }`}
                    >
                      {getStatusActionLabel(activeWorkerJob.status).label}
                    </button>
                  )}
                </div>
              </div>

              {/* Status workflow graphic */}
              <div className="grid grid-cols-4 gap-2 text-center mt-6 p-4 bg-slate-50 border border-slate-200/60 rounded-2xl max-w-xl mx-auto text-xs">
                {[
                  { step: "assigned", label: "Assigned" },
                  { step: "en_route", label: "En Route" },
                  { step: "cleaning", label: "Cleaning" },
                  { step: "completed", label: "Completed" },
                ].map((item, idx) => {
                  const targetIdx = ["assigned", "en_route", "cleaning", "completed"].indexOf(activeWorkerJob.status);
                  const isPast = idx <= targetIdx;
                  return (
                    <div key={item.step} className="flex flex-col items-center">
                      <div className={`w-4 h-4 rounded-full mb-1 ${
                        isPast ? "bg-emerald-500 scale-110" : "bg-slate-300"
                      }`}></div>
                      <span className={`text-[10px] font-bold ${
                        isPast ? "text-slate-900" : "text-slate-400"
                      }`}>{item.label}</span>
                    </div>
                  );
                })}
              </div>

              {/* Specific job notes instructions */}
              <div className="mt-6 text-left text-xs bg-slate-950 p-4 rounded-2xl text-slate-300 font-mono">
                <span className="text-emerald-400 block mb-1 font-semibold text-[10px] uppercase">Service Notes Left By Client:</span>
                <p>"{activeWorkerJob.notes || "No custom steps requested. Carry standard materials."}"</p>
              </div>

            </div>
          ) : (
            <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl p-8 text-center max-w-md mx-auto">
              <AlertCircle className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <h4 className="text-xs font-bold text-slate-900">Awaiting Service Requests</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">You don't have any active assignments. Ensure your toggling status above is "Available" to match households.</p>
            </div>
          )}

          {/* SECONDARY LEDGER SECTION */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* EARNINGS DETAILED PANEL (6 cols) */}
            <div className="lg:col-span-8 space-y-6">
              
              <div className="flex justify-between items-center">
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-1.5"><DollarSign size={18} className="text-emerald-600" /> KES Earnings Ledger</h3>
                <span className="text-[10px] text-slate-400 font-medium">Automatic billing: 90% Cleaner Earning, 10% Platform Escrow Fee</span>
              </div>

              {/* Sub categories grid */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-slate-900">
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm text-left">
                  <span className="text-[9px] uppercase font-bold text-slate-500">Daily Earning</span>
                  <div className="text-base font-extrabold mt-1 text-slate-950">KES {sums.daily.toLocaleString()}</div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm text-left">
                  <span className="text-[9px] uppercase font-bold text-slate-500">7-Day Pool</span>
                  <div className="text-base font-extrabold mt-1 text-slate-950">KES {sums.weekly.toLocaleString()}</div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm text-left">
                  <span className="text-[9px] uppercase font-bold text-slate-500">30-Day Pool</span>
                  <div className="text-base font-extrabold mt-1 text-slate-950">KES {sums.monthly.toLocaleString()}</div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm text-left bg-emerald-500 border-emerald-600">
                  <span className="text-[9px] uppercase font-bold text-emerald-900">Total Net Earn</span>
                  <div className="text-base font-black mt-1 text-slate-950">KES {sums.total.toLocaleString()}</div>
                </div>
              </div>

              {/* Earnings table list */}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <table className="w-full text-left text-xs text-slate-800 divide-y divide-slate-100">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[9px] border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Earning ID</th>
                      <th className="px-4 py-3">Assigned Invoice</th>
                      <th className="px-4 py-3">Client Total Paid</th>
                      <th className="px-4 py-3">10% Platform Fee</th>
                      <th className="px-4 py-3">My 90% Net</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {earnings.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-slate-400">Complete jobs to disburse KES.</td>
                      </tr>
                    ) : (
                      earnings.map((earn) => (
                        <tr key={earn.earningId}>
                          <td className="px-4 py-3 font-mono font-bold text-slate-950 uppercase">{earn.earningId}</td>
                          <td className="px-4 py-3">{earn.bookingId}</td>
                          <td className="px-4 py-3 text-slate-500">KES {earn.amount.toLocaleString()}</td>
                          <td className="px-4 py-3 text-red-500">-KES {earn.platformFee.toLocaleString()}</td>
                          <td className="px-4 py-3 font-bold text-emerald-600">KES {earn.netAmount.toLocaleString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

                        {/* REVIEWS & PROFILE SETTINGS SEGMENT (4 cols) */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Profile Settings Card */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4 text-slate-900">
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-1.5 border-b border-slate-150 pb-3">
                  <Settings size={18} className="text-slate-600" /> Specialist Profile Settings
                </h3>

                <form onSubmit={handleUpdateProfile} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Work Bio</label>
                    <textarea
                      required
                      value={bioText}
                      onChange={(e) => setBioText(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs focus:outline-none focus:border-slate-850 resize-none leading-relaxed"
                      rows={3}
                      placeholder="Describe your expertise and service experience..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Hourly Rate (KES)</label>
                      <input
                        type="number"
                        min={100}
                        required
                        value={rateVal}
                        onChange={(e) => setRateVal(Number(e.target.value))}
                        className="w-full border border-slate-200 rounded-xl p-2.5 text-xs focus:outline-none focus:border-slate-850 font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Base Location</label>
                      <select
                        value={locVal}
                        onChange={(e) => setLocVal(e.target.value)}
                        className="w-full border border-slate-200 bg-white rounded-xl p-2.5 text-xs focus:outline-none focus:border-slate-850 cursor-pointer font-semibold text-slate-800"
                      >
                        <option value="Kilimani">Kilimani</option>
                        <option value="Westlands">Westlands</option>
                        <option value="Karen">Karen</option>
                        <option value="Kileleshwa">Kileleshwa</option>
                        <option value="Lavington">Lavington</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl cursor-pointer text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Settings size={13} /> Update Profile
                  </button>
                </form>
              </div>

              {/* Assessment feed */}
              <div className="space-y-4">
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-1.5"><MessageSquare size={18} /> Customer Assessment Feed</h3>

                {reviews.length === 0 ? (
                  <p className="bg-white border border-slate-200 text-slate-400 p-6 rounded-2xl text-center text-xs">No stars assessments yet. Deliver jobs with good attitude to collect praise.</p>
                ) : (
                  <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
                    {reviews.map((rev) => (
                      <div key={rev.reviewId} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-slate-450 font-bold uppercase">{rev.reviewId}</span>
                          <div className="flex gap-0.5 text-amber-500">
                            {Array.from({ length: rev.rating }).map((_, st) => (
                              <Star key={st} size={10} className="fill-amber-500 text-amber-500" />
                            ))}
                          </div>
                        </div>
                        
                        <p className="text-xs text-slate-600 italic">"{rev.comment}"</p>
                        
                        <span className="text-[9px] text-slate-400 font-semibold uppercase block tracking-wide">Client ID: {rev.reviewerId}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>  </div>

          </div>

        </div>
      )}

    </div>
  );
}
