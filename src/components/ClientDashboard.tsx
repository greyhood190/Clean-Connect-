/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, Booking, Payment, Review, Notification } from "../types";
import { 
  Plus, Calendar, CreditCard, Clock, MapPin, Sparkles, AlertCircle, 
  Star, MessageSquare, Check, RotateCcw, X, CheckCircle2, ShieldAlert
} from "lucide-react";

interface ClientDashboardProps {
  currentUser: User;
  onNavigateToBooking: () => void;
}

export default function ClientDashboard({ currentUser, onNavigateToBooking }: ClientDashboardProps) {
  const [data, setData] = useState<{
    bookings: any[];
    payments: Payment[];
    reviews: Review[];
    notifications: Notification[];
  }>({
    bookings: [],
    payments: [],
    reviews: [],
    notifications: []
  });

  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState<{
    bookingId: string;
    cleanerId: string;
    rating: number;
    comment: string;
  } | null>(null);

  // Stats calculation
  const totalBookings = data.bookings.length;
  const activeBookings = data.bookings.filter(b => b.status !== "completed" && b.status !== "cancelled").length;
  const completedJobs = data.bookings.filter(b => b.status === "completed").length;
  const totalSpent = data.bookings
    .filter(b => b.paymentStatus === "success")
    .reduce((acc, curr) => acc + curr.totalPrice, 0);

  const activeBooking = data.bookings.find(b => b.status !== "completed" && b.status !== "cancelled");

  // Load all dashboard info
  const loadDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch bookings (returns combined client + cleaner details)
      const resBookings = await fetch("/api/bookings");
      const listBookings = await resBookings.json();

      // Filter local user's bookings
      const clientBookings = listBookings.filter((b: any) => b.clientId === currentUser.uid);

      // Fetch reviews
      const resReviews = await fetch("/api/reviews");
      const listReviews = await resReviews.json();

      // Fetch notifications
      const resNotifs = await fetch(`/api/notifications/${currentUser.uid}`);
      const listNotifs = await resNotifs.json();

      setData({
        bookings: clientBookings,
        payments: [], // fetched together with bookings
        reviews: listReviews.filter((r: any) => r.reviewerId === currentUser.uid),
        notifications: listNotifs
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
    // Poll for status updates every 6 seconds to capture live cleaner updates
    const timer = setInterval(() => {
      loadDashboardData();
    }, 6000);
    return () => clearInterval(timer);
  }, [currentUser]);

  // Submit client review
  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewForm) return;

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: reviewForm.bookingId,
          reviewerId: currentUser.uid,
          revieweeId: reviewForm.cleanerId,
          rating: reviewForm.rating,
          comment: reviewForm.comment
        })
      });
      const res = await response.json();
      if (res.success) {
        setReviewForm(null);
        loadDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Mark all notifications read
  const handleMarkNotifsRead = async () => {
    try {
      await fetch(`/api/notifications/${currentUser.uid}/read`, { method: "POST" });
      loadDashboardData();
    } catch (e) {
      console.error(e);
    }
  };

  const getStatusBadge = (status: Booking["status"]) => {
    switch (status) {
      case "pending":
        return <span className="bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">Awaiting Match</span>;
      case "assigned":
        return <span className="bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">Pro Assigned</span>;
      case "en_route":
        return <span className="bg-purple-100 text-purple-800 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">En Route</span>;
      case "cleaning":
        return <span className="bg-teal-100 text-teal-800 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider animate-pulse">Cleaning in Progress</span>;
      case "completed":
        return <span className="bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">Completed</span>;
      default:
        return <span className="bg-slate-100 text-slate-800 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">Cancelled</span>;
    }
  };

  // Timeline helpers for active tracker
  const TIMELINE_STEPS = [
    { id: "pending", label: "Pending" },
    { id: "assigned", label: "Assigned" },
    { id: "en_route", label: "En Route" },
    { id: "cleaning", label: "Cleaning" },
    { id: "completed", label: "Completed" }
  ];

  const getActiveStepIndex = (status: Booking["status"]) => {
    return TIMELINE_STEPS.findIndex(s => s.id === status);
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 md:px-8 space-y-10 bg-slate-50 min-h-screen">
      
      {/* Welcome header info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Welcome back, {currentUser.fullName}!</h2>
          <p className="text-slate-500 text-xs mt-1">Manage cleaning plans, monitor active workflows, and review professionals in KES.</p>
        </div>
        
        <button
          onClick={onNavigateToBooking}
          className="bg-emerald-600 hover:bg-emerald-500 shadow shadow-emerald-500/20 text-slate-950 font-extrabold text-xs px-5 py-3.5 rounded-xl flex items-center gap-1.5 self-start cursor-pointer transition-colors"
        >
          <Plus size={16} /> Schedule Professional Service
        </button>
      </div>

      {loading && data.bookings.length === 0 ? (
        <div className="py-12 text-center text-xs text-slate-500">Loading your secure client database...</div>
      ) : (
        <div className="space-y-10">
          
          {/* Overview Cards Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Total Bookings</span>
              <div className="text-2xl font-black text-slate-900 mt-1">{totalBookings} times</div>
            </div>
            
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Active Bookings</span>
              <div className="text-2xl font-black text-emerald-600 mt-1">{activeBookings} active</div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Completed Jobs</span>
              <div className="text-2xl font-black text-slate-900 mt-1">{completedJobs} completed</div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Total KES Spent</span>
              <div className="text-2xl font-black text-slate-900 mt-1">KES {totalSpent.toLocaleString()}</div>
            </div>
          </div>

          {/* ACTIVE BOOKING TRACKER WITH PROGRESS TIMELINE */}
          {activeBooking && (
            <div className="bg-white border-2 border-emerald-500/30 rounded-3xl p-6 md:p-8 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide">Live Booking Tracker</span>
                  <h3 className="text-lg font-bold text-slate-900 mt-2">Active Service: {activeBooking.serviceName}</h3>
                  <p className="text-slate-500 text-[11px] mt-0.5">Assigned Specialist: <span className="font-bold text-slate-900">{activeBooking.cleanerName}</span> ({activeBooking.cleanerPhone})</p>
                </div>
                <div className="text-left md:text-right">
                  <span className="text-[10px] text-slate-400 block uppercase font-medium">Tracking Status</span>
                  {getStatusBadge(activeBooking.status)}
                </div>
              </div>

              {/* Progress timeline */}
              <div className="relative flex items-center justify-between max-w-2xl mx-auto mt-8 mb-4">
                <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-slate-100 -z-10 transform -translate-y-1/2"></div>
                
                {TIMELINE_STEPS.map((step, idx) => {
                  const activeIndex = getActiveStepIndex(activeBooking.status);
                  const isDone = idx < activeIndex;
                  const isCurrent = idx === activeIndex;
                  return (
                    <div key={step.id} className="flex flex-col items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border-2 transition-all ${
                        isDone 
                          ? "bg-emerald-500 border-emerald-500 text-white shadow-md shadow-emerald-500/20" 
                          : isCurrent 
                            ? "bg-white border-emerald-600 text-emerald-600 shadow-md animate-pulse ring-4 ring-emerald-100" 
                            : "bg-white border-slate-200 text-slate-400"
                      }`}>
                        {isDone ? <Check size={12} className="stroke-[3]" /> : idx + 1}
                      </div>
                      <span className={`text-[10px] font-bold mt-2 ${
                        isDone || isCurrent ? "text-slate-900 font-extrabold" : "text-slate-400 font-medium"
                      }`}>
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {activeBooking.status === "en_route" && (
                <div className="bg-purple-50 text-purple-900 border border-purple-200 p-4 rounded-2xl text-xs flex items-center gap-2.5 mt-8 max-w-sm mx-auto">
                  <MapPin className="text-purple-600 shrink-0" size={16} />
                  <span><strong>Faith Kiprop</strong> is currently on transit and has toggled en route. Prepare home access.</span>
                </div>
              )}
              {activeBooking.status === "cleaning" && (
                <div className="bg-teal-50 text-teal-900 border border-teal-200 p-4 rounded-xl text-xs flex items-center gap-2.5 mt-8 max-w-sm mx-auto">
                  <Sparkles className="text-teal-600 shrink-0 animate-pulse" size={16} />
                  <span>Vacuum and soap detailing currently active in your kitchens and bathrooms.</span>
                </div>
              )}
            </div>
          )}

          {/* MAIN COLUMN SPLIT */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            
            {/* Booking History (Columns: 3) */}
            <div className="lg:col-span-3 space-y-4">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2"><Calendar size={18} /> Booking & Service History</h3>
              
              {data.bookings.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center flex flex-col items-center">
                  <AlertCircle className="w-8 h-8 text-slate-400 mb-2" />
                  <h4 className="text-xs font-bold text-slate-900">No appointments scheduled</h4>
                  <p className="text-slate-500 text-[11px] mt-1">Book your first professional Kenya cleaner today!</p>
                </div>
              ) : (
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-800 divide-y divide-slate-100">
                      <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                        <tr>
                          <th className="px-5 py-4">Booking ID</th>
                          <th className="px-5 py-4">Service</th>
                          <th className="px-5 py-4">Assigned Pro</th>
                          <th className="px-5 py-4">Date & Time</th>
                          <th className="px-5 py-4">Amount</th>
                          <th className="px-5 py-4">Status</th>
                          <th className="px-5 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {data.bookings.map((bk) => {
                          const hasReviewed = data.reviews.some(r => r.bookingId === bk.bookingId);
                          return (
                            <tr key={bk.bookingId} className="hover:bg-slate-50/50 transition-colors">
                              <td className="px-5 py-4 font-bold text-slate-950">{bk.bookingId}</td>
                              <td className="px-5 py-4">
                                <div className="font-semibold text-slate-900">{bk.serviceName}</div>
                                <span className="text-[10px] text-slate-500 font-medium">{bk.address}</span>
                              </td>
                              <td className="px-5 py-4">
                                <div className="flex items-center gap-2">
                                  {bk.cleanerPhoto ? (
                                    <img src={bk.cleanerPhoto} alt={bk.cleanerName} className="w-6 h-6 rounded-full object-cover" />
                                  ) : (
                                    <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold flex items-center justify-center">UN</div>
                                  )}
                                  <span className="font-medium">{bk.cleanerName}</span>
                                </div>
                              </td>
                              <td className="px-5 py-4 text-slate-600 font-medium">{new Date(bk.scheduledAt).toLocaleString("en-US", { month: "short", day: "numeric" })}</td>
                              <td className="px-5 py-4 font-bold text-slate-950">KES {bk.totalPrice.toLocaleString()}</td>
                              <td className="px-5 py-4">{getStatusBadge(bk.status)}</td>
                              <td className="px-5 py-4 text-right">
                                {bk.status === "completed" && (
                                  hasReviewed ? (
                                    <span className="text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded text-[10px] font-semibold"><Check size={10} className="inline mr-0.5" /> Reviewed</span>
                                  ) : (
                                    <button
                                      onClick={() => setReviewForm({
                                        bookingId: bk.bookingId,
                                        cleanerId: bk.cleanerId,
                                        rating: 5,
                                        comment: ""
                                      })}
                                      className="bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 ml-auto transition-colors cursor-pointer"
                                    >
                                      <Star size={12} className="fill-amber-950 text-amber-950" /> Rate Cleaner
                                    </button>
                                  )
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Payment ledger history */}
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2 pt-6"><CreditCard size={18} /> Safaricom M-Pesa & Card Ledger</h3>
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <table className="w-full text-left text-xs text-slate-800 divide-y divide-slate-100">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-4">Transaction Code</th>
                      <th className="px-5 py-4">Service Invoice ID</th>
                      <th className="px-5 py-4">Billing Channel</th>
                      <th className="px-5 py-4">Verification Ref</th>
                      <th className="px-5 py-4">Amount Paid</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {data.bookings.map((bk) => (
                      <tr key={bk.bookingId}>
                        <td className="px-5 py-4 font-mono font-bold text-slate-950 uppercase">{bk.paymentRef || "PEND_PROMPT"}</td>
                        <td className="px-5 py-4">{bk.bookingId}</td>
                        <td className="px-5 py-4">
                          <span className="uppercase font-bold text-[10px] text-slate-500">{bk.paymentMethod || "M-PESA"}</span>
                        </td>
                        <td className="px-5 py-4">
                          <span className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-2 py-0.5 rounded text-[10px] font-bold">SUCCESS (ESCROW)</span>
                        </td>
                        <td className="px-5 py-4 font-bold text-slate-950">KES {bk.totalPrice.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>

            {/* Notifications and Reviews Side Panel (Columns: 1) */}
            <div className="space-y-6">
              
              {/* Notifications panel */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 md:p-5 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-xs font-extrabold uppercase text-slate-500 tracking-wider">Alerts & Notifications</h4>
                  {data.notifications.some(n => !n.isRead) && (
                    <button
                      onClick={handleMarkNotifsRead}
                      className="text-[10px] text-emerald-600 font-bold hover:underline"
                    >
                      Clear Unread
                    </button>
                  )}
                </div>

                {data.notifications.length === 0 ? (
                  <p className="text-center text-[10px] text-slate-400 py-6">No historical alerts available.</p>
                ) : (
                  <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                    {data.notifications.map((notif) => (
                      <div
                        key={notif.notificationId}
                        className={`p-2.5 rounded-lg border text-[11px] ${
                          notif.isRead 
                            ? "border-slate-100 bg-white" 
                            : "border-emerald-200 bg-emerald-50/15"
                        }`}
                      >
                        <div className="flex justify-between items-start font-bold text-slate-900 mb-0.5">
                          <span>{notif.title}</span>
                          {!notif.isRead && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>}
                        </div>
                        <p className="text-slate-600 line-clamp-3 font-medium leading-relaxed">{notif.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Reviewed Specialists */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 md:p-5 shadow-sm">
                <h4 className="text-xs font-extrabold uppercase text-slate-500 tracking-wider mb-4 flex items-center gap-1.5"><MessageSquare size={14} /> My Feedback</h4>
                
                {data.reviews.length === 0 ? (
                  <p className="text-center text-[10px] text-slate-400 py-6">You haven't authored any reviews yet.</p>
                ) : (
                  <div className="space-y-3">
                    {data.reviews.map((rev) => (
                      <div key={rev.reviewId} className="p-3 border border-slate-100 rounded-xl bg-slate-50 text-[11px] space-y-1">
                        <div className="flex gap-0.5 text-amber-500 justify-start">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <Star key={i} size={10} className="fill-amber-500 text-amber-500" />
                          ))}
                        </div>
                        <p className="text-slate-700 italic">"{rev.comment}"</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

          </div>

        </div>
      )}

      {/* COMPACT REVIEW AUTHOR FORM OVERLAY MODAL */}
      {reviewForm && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleReviewSubmit}
            className="bg-white border border-slate-200 max-w-sm w-full p-6 rounded-3xl shadow-xl flex flex-col justify-start animate-slide-up text-slate-900"
          >
            <div className="flex justify-between items-center pb-3 border-b border-slate-200">
              <h4 className="text-sm font-extrabold text-slate-900">Assess Specialist Service</h4>
              <button
                type="button"
                onClick={() => setReviewForm(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={16} />
              </button>
            </div>

            <div className="my-6 space-y-4">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Select Star Rating</span>
              <div className="flex gap-1 justify-center">
                {[1, 2, 3, 4, 5].map((starValue) => {
                  const clicked = starValue <= reviewForm.rating;
                  return (
                    <button
                      key={starValue}
                      type="button"
                      onClick={() => setReviewForm({ ...reviewForm, rating: starValue })}
                      className="p-1 cursor-pointer scale-125 hover:scale-135 transition-transform"
                    >
                      <Star size={24} className={`stroke-2 ${clicked ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Write Comments & Feedback</label>
                <textarea
                  required
                  placeholder="Ex. She details the kitchen beautifully and has perfect M-Pesa politeness..."
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  rows={3}
                  className="w-full border border-slate-200 p-2.5 rounded-xl text-xs focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-xl transition-colors cursor-pointer w-full"
            >
              Submit Star Review
            </button>
          </form>
        </div>
      )}

    </div>
  );
}
