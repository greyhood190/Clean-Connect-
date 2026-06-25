/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, Cleaner, Booking, Earning } from "../types";
import { 
  Users, Calendar, ShieldCheck, TrendingUp, Search, Filter, Trash2, 
  Check, X, Ban, ShieldAlert, AlertCircle, RefreshCw, BarChart2, PieChart,
  Pencil, Plus
} from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>({
    totalUsers: 0,
    totalClients: 0,
    totalCleaners: 0,
    pendingCleaners: 0,
    totalBookings: 0,
    revenue: { total: 0, platform: 0, cleaners: 0 }
  });

  const [users, setUsers] = useState<User[]>([]);
  const [cleaners, setCleaners] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters and queries
  const [userQuery, setUserQuery] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("");

  // Create User state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    role: "client" as any,
    bio: "Professional Cleaner vetted and ready to connect.",
    hourlyRate: 450,
    location: "Kilimani",
    password: "Password123"
  });

  // Edit User state
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState({
    fullName: "",
    phone: "",
    role: "client" as any,
    bio: "",
    hourlyRate: 450,
    location: "Kilimani"
  });

  const fetchAdminData = async () => {
    try {
      setLoading(true);

      // Fetch analytics summary
      const resStats = await fetch("/api/analytics/summary");
      const summaryStats = await resStats.json();
      setStats(summaryStats);

      // Fetch users
      const resUsers = await fetch("/api/users");
      const listUsers = await resUsers.json();
      setUsers(listUsers);

      // Fetch cleaners
      const resCleaners = await fetch("/api/cleaners");
      const listCleaners = await resCleaners.json();
      setCleaners(listCleaners);

      // Fetch bookings
      const resBookings = await fetch("/api/bookings");
      const listBookings = await resBookings.json();
      setBookings(listBookings);

    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // Action: Approve/Reject Cleaner
  const handleVerifyCleaner = async (cleanerId: string, status: "approved" | "rejected") => {
    try {
      const response = await fetch(`/api/cleaners/${cleanerId}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      const data = await response.json();
      if (data.success) {
        fetchAdminData();
        alert(`Cleaner status updated to: ${status}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Action: Create User
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(createForm)
      });
      const data = await res.json();
      if (data.success) {
        setShowCreateModal(false);
        setCreateForm({
          fullName: "",
          email: "",
          phone: "",
          role: "client",
          bio: "Professional Cleaner vetted and ready to connect.",
          hourlyRate: 450,
          location: "Kilimani",
          password: "Password123"
        });
        fetchAdminData();
        alert("New account created successfully!");
      } else {
        alert(data.error || "Failed to create account.");
      }
    } catch (err) {
      console.error(err);
      alert("Error occurred while creating account.");
    }
  };

  // Action: Start Edit
  const startEditUser = (u: User) => {
    setEditingUser(u);
    const cleanerRecord = cleaners.find(c => c.userId === u.uid);
    setEditForm({
      fullName: u.fullName,
      phone: u.phone,
      role: u.role,
      bio: cleanerRecord?.bio || "Professional Cleaner vetted and ready to connect.",
      hourlyRate: cleanerRecord?.hourlyRate || 450,
      location: cleanerRecord?.location || "Kilimani"
    });
  };

  // Action: Save Edit
  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    try {
      // 1. Update user record
      const resUser = await fetch(`/api/users/${editingUser.uid}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: editForm.fullName,
          phone: editForm.phone,
          role: editForm.role
        })
      });
      const dataUser = await resUser.json();
      
      // 2. If it is or was a cleaner, update cleaner details
      const cleanerRecord = cleaners.find(c => c.userId === editingUser.uid);
      if (cleanerRecord) {
        await fetch(`/api/cleaners/${cleanerRecord.cleanerId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bio: editForm.bio,
            hourlyRate: Number(editForm.hourlyRate),
            location: editForm.location
          })
        });
      }
      
      setEditingUser(null);
      fetchAdminData();
      alert("User account updated successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to update user profile.");
    }
  };

  // Action: Delete/Suspend User
  const handleDeleteUser = async (uid: string) => {
    if (!window.confirm("Are you sure you want to suspend/delete this user? All associated profiles will be removed.")) return;
    try {
      const response = await fetch(`/api/users/${uid}`, { method: "DELETE" });
      const data = await response.json();
      if (data.success) {
        fetchAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Filter lists
  const filteredUsers = users.filter(u => {
    const matchesSearch = u.fullName.toLowerCase().includes(userQuery.toLowerCase()) || 
                          u.email.toLowerCase().includes(userQuery.toLowerCase()) ||
                          u.phone.includes(userQuery);
    const matchesRole = userRoleFilter ? u.role === userRoleFilter : true;
    return matchesSearch && matchesRole;
  });

  const filteredBookings = bookings.filter(b => {
    return bookingStatusFilter ? b.status === bookingStatusFilter : true;
  });

  // Safe statuses badge
  const getStatusBadge = (status: Booking["status"]) => {
    switch (status) {
      case "pending":
        return <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Pending Match</span>;
      case "assigned":
        return <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Match Assigned</span>;
      case "en_route":
        return <span className="bg-purple-100 text-purple-800 px-2 py-0.5 rounded text-[10px] font-bold uppercase">En Route</span>;
      case "cleaning":
        return <span className="bg-teal-100 text-teal-800 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Cleaning</span>;
      case "completed":
        return <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Completed</span>;
      default:
        return <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Cancelled</span>;
    }
  };

  // Vetting query cleaners
  const pendingQueue = cleaners.filter(c => c.verificationStatus === "pending");

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 md:px-8 space-y-10 bg-slate-50 min-h-screen">
      
      {/* Admin header specs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6 w-full">
        <div>
          <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">Administration Suite</span>
          <h2 className="text-3xl font-extrabold text-slate-900 mt-1.5 tracking-tight">Clean Connect Admin Center</h2>
          <p className="text-slate-500 text-xs mt-0.5">Control roles, approve background checks, and track financial/operational statistics.</p>
        </div>

        <button
          onClick={fetchAdminData}
          className="bg-white hover:bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold font-sans flex items-center gap-1.5 cursor-pointer text-slate-700 shadow-sm transition-all"
        >
          <RefreshCw size={14} /> Refresh Registry
        </button>
      </div>

      {loading && users.length === 0 ? (
        <div className="py-12 text-center text-xs text-slate-500">Retrieving administration database...</div>
      ) : (
        <div className="space-y-10">
          
          {/* CORE PLATFORM STATS */}
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 md:gap-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
              <span className="text-[9px] uppercase font-bold text-slate-400">Total accounts</span>
              <div className="text-lg font-black text-slate-900 mt-1">{stats.totalUsers} profiles</div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
              <span className="text-[9px] uppercase font-bold text-slate-400">Clients count</span>
              <div className="text-lg font-black text-slate-900 mt-1">{stats.totalClients} clients</div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
              <span className="text-[9px] uppercase font-bold text-slate-400">Vetted Cleaners</span>
              <div className="text-lg font-black text-slate-900 mt-1">{stats.totalCleaners} cleaners</div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
              <span className="text-[9px] uppercase font-bold text-slate-400">Booking Volume</span>
              <div className="text-lg font-black text-slate-900 mt-1">{stats.totalBookings} booked</div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm bg-blue-50/25 border-blue-100">
              <span className="text-[9px] uppercase font-bold text-blue-500">Unverified Audits</span>
              <div className="text-lg font-black text-blue-700 mt-1 flex items-center gap-1">{stats.pendingCleaners} query {stats.pendingCleaners > 0 && <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>}</div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm bg-emerald-50 border-emerald-100">
              <span className="text-[9px] uppercase font-bold text-emerald-600">Platform Revenue (10%)</span>
              <div className="text-lg font-black text-emerald-800 mt-1">KES {stats.revenue ? stats.revenue.platform.toLocaleString() : "0"}</div>
            </div>
          </div>

          {/* BACKGROUND CHECKS VETTING QUEUE */}
          {pendingQueue.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <ShieldAlert className="text-blue-600" size={20} />
                <h3 className="text-base font-extrabold text-slate-900">Background Verification Auditing Queue ({pendingQueue.length})</h3>
              </div>
              <p className="text-slate-500 text-[11px] mb-6">Review Certificate of Good conduct, national ID documentation, and professional experience statements before authorizing matchmaking eligibility.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pendingQueue.map((c) => {
                  const u = users.find(usr => usr.uid === c.userId);
                  return (
                    <div key={c.cleanerId} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <img src={u?.profilePhoto} className="w-9 h-9 rounded-full object-cover border border-slate-200" alt="cleaner" />
                          <div>
                            <h4 className="text-xs font-bold text-slate-900">{u?.fullName || "Unregistered Cleaner"}</h4>
                            <span className="text-[10px] text-slate-500">{u?.email} • {u?.phone}</span>
                          </div>
                        </div>

                        <div className="text-[11px] text-slate-600 leading-relaxed border-t border-slate-250 pt-2 font-medium">
                          <span className="text-[10px] font-bold text-slate-800 block">Bio Details / Documents Status:</span>
                          "{c.bio}"
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500 bg-white p-2 rounded-xl border border-slate-150 font-semibold mt-2">
                          <div>📍 Estate: <strong className="text-slate-950">{c.location}</strong></div>
                          <div>💰 Requested: <strong className="text-slate-950">KES {c.hourlyRate}/Hr</strong></div>
                        </div>
                      </div>

                      <div className="flex gap-2.5 mt-4 border-t border-slate-200 pb-1 pt-3">
                        <button
                          onClick={() => handleVerifyCleaner(c.cleanerId, "approved")}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold py-2 rounded-lg text-[11px] flex items-center justify-center gap-1 cursor-pointer transition-colors"
                        >
                          <Check size={12} className="stroke-[3]" /> Approve Vetting
                        </button>
                        <button
                          onClick={() => handleVerifyCleaner(c.cleanerId, "rejected")}
                          className="bg-white hover:bg-red-50 text-red-600 border border-slate-200 font-bold px-3 py-2 rounded-lg text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <X size={12} /> Reject doc
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* VISUAL ANALYTICS trends */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Chart 1: Revenue Trends (HTML visual bars) */}
            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
              <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1"><TrendingUp size={14} className="text-emerald-600" /> Revenue Growth Index (KES)</h4>
              <div className="min-h-40 flex items-end justify-between font-bold text-slate-900 pt-6">
                {[
                  { label: "Wk 1", val: 12500, scale: "30%" },
                  { label: "Wk 2", val: 18450, scale: "45%" },
                  { label: "Wk 3", val: 24700, scale: "65%" },
                  { label: "Wk 4", val: Math.max(34000, stats.revenue ? stats.revenue.total * 0.15 : 34000), scale: "90%" }
                ].map((item) => (
                  <div key={item.label} className="flex flex-col items-center gap-2 flex-1 group">
                    <span className="text-[9px] text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">KES {Math.round(item.val).toLocaleString()}</span>
                    <div className="bg-emerald-500 hover:bg-emerald-400 rounded-t w-8 transition-all" style={{ height: item.scale }}></div>
                    <span className="text-[10px] text-slate-500 font-medium">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Chart 2: Service Popularity (HTML segment representation) */}
            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
              <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1"><BarChart2 size={14} className="text-blue-600" /> Service Category metrics</h4>
              
              <div className="space-y-2 text-xs text-slate-800">
                {[
                  { name: "Home Cleaning", pct: 45, color: "bg-emerald-500" },
                  { name: "Office Deep clean", pct: 25, color: "bg-blue-500" },
                  { name: "Move-Out Overhaul", pct: 20, color: "bg-purple-500" },
                  { name: "Post-Construction", pct: 10, color: "bg-amber-400" }
                ].map((item) => (
                  <div key={item.name} className="space-y-1 font-medium">
                    <div className="flex justify-between text-[10px] text-slate-600 text-left">
                      <span>{item.name}</span>
                      <span>{item.pct}% bookings</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className={`${item.color} h-full`} style={{ width: `${item.pct}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Chart 3: Platform performance analytics */}
            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
              <h4 className="text-xs font-bold text-slate-900 mb-4 flex items-center gap-1"><PieChart size={14} className="text-purple-600" /> Operational efficiency</h4>
              
              <div className="space-y-3.5 text-xs text-slate-800 font-semibold">
                <div className="flex justify-between p-2.5 bg-slate-50 border border-slate-200/60 rounded-xl">
                  <span className="text-slate-500 font-medium">Rating Index average</span>
                  <span className="text-slate-900 font-extrabold flex items-center gap-0.5">4.88 ★</span>
                </div>
                <div className="flex justify-between p-2.5 bg-slate-50 border border-slate-200/60 rounded-xl">
                  <span className="text-slate-500 font-medium">Successful payout escrow</span>
                  <span className="text-emerald-600 font-extrabold">100.0% paid</span>
                </div>
                <div className="flex justify-between p-2.5 bg-slate-50 border border-slate-200/60 rounded-xl">
                  <span className="text-slate-500 font-medium font-medium">Resolution assistance rate</span>
                  <span className="text-slate-900 font-extrabold">99.8% solved</span>
                </div>
              </div>
            </div>

          </div>

          {/* MAIN CRM SYSTEM TAB BLOCK */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* User Account Manager (7 cols) */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
                <div className="flex items-center gap-3">
                  <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2"><Users size={18} /> CRM Account Central</h3>
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-extrabold px-3 py-1.5 rounded-lg text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Plus size={12} className="stroke-[3]" /> Add User
                  </button>
                </div>
                
                {/* Search / Filter widgets */}
                <div className="flex flex-wrap gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={12} />
                    <input
                      type="text"
                      placeholder="Search name, phone..."
                      value={userQuery}
                      onChange={(e) => setUserQuery(e.target.value)}
                      className="border border-slate-200 bg-white rounded-lg pl-7 pr-3 py-1.5 text-[11px] focus:outline-none focus:border-slate-800"
                    />
                  </div>

                  <select
                    value={userRoleFilter}
                    onChange={(e) => setUserRoleFilter(e.target.value)}
                    className="border border-slate-200 bg-white rounded-lg px-2 py-1.5 text-[11px] cursor-pointer"
                  >
                    <option value="">All Roles</option>
                    <option value="client">Clients</option>
                    <option value="cleaner">Cleaners</option>
                    <option value="admin">Administrators</option>
                  </select>
                </div>
              </div>

              {/* User management table */}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-800 divide-y divide-slate-100">
                    <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3">Profile Details</th>
                        <th className="px-4 py-3">Safaricom Phone</th>
                        <th className="px-4 py-3">Platform Role</th>
                        <th className="px-4 py-3 text-right">Emergency Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredUsers.map((u) => (
                        <tr key={u.uid} className="hover:bg-slate-50/40 transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <img src={u.profilePhoto} className="w-6 h-6 rounded-full object-cover border border-slate-200 shadow-sm" alt="m" />
                              <div>
                                <h5 className="font-bold text-slate-900">{u.fullName}</h5>
                                <span className="text-[10px] text-slate-500 font-semibold block">{u.email}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-slate-600 font-mono font-bold">{u.phone || "---"}</td>
                          <td className="px-4 py-3">
                            {u.role === "admin" && <span className="bg-red-50 text-red-700 px-2.5 py-0.5 rounded text-[9px] font-bold uppercase">Super Admin</span>}
                            {u.role === "cleaner" && <span className="bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded text-[9px] font-bold uppercase">Cleaner</span>}
                            {u.role === "client" && <span className="bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded text-[9px] font-bold uppercase">Client</span>}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => startEditUser(u)}
                                className="text-slate-600 hover:text-slate-900 p-1.5 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                                title="Edit User Details"
                              >
                                <Pencil size={11} />
                              </button>
                              {u.role !== "admin" && (
                                <button
                                  onClick={() => handleDeleteUser(u.uid)}
                                  className="text-red-500 hover:text-red-700 p-1.5 bg-red-50 hover:bg-red-100 rounded-lg transition-colors cursor-pointer"
                                  title="Suspend Account"
                                >
                                  <Trash2 size={11} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Booking filter ledger (5 cols) */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-1.5"><Calendar size={18} /> Booking Auditor</h3>
                
                <select
                  value={bookingStatusFilter}
                  onChange={(e) => setBookingStatusFilter(e.target.value)}
                  className="border border-slate-200 bg-white rounded-lg px-2.5 py-1 text-[11px] cursor-pointer"
                >
                  <option value="">All Statuses</option>
                  <option value="pending">Awaiting Match</option>
                  <option value="assigned">Assigned</option>
                  <option value="en_route">En Route</option>
                  <option value="cleaning">Cleaning</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              {/* Bookings auditor checklist */}
              <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                {filteredBookings.map((bk) => (
                  <div key={bk.bookingId} className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-xs text-slate-950 uppercase">{bk.bookingId}</h4>
                        <span className="text-[10px] text-slate-500 block font-semibold">{bk.serviceName}</span>
                      </div>
                      <div>
                        {getStatusBadge(bk.status)}
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-2 text-[10px] text-slate-600 font-medium space-y-1">
                      <div>👤 Client: <strong className="text-slate-900">{bk.clientName}</strong></div>
                      <div>🧹 Pro: <strong className="text-slate-900">{bk.cleanerName}</strong></div>
                      <div>💰 Escrow Billing: <strong className="text-slate-900">KES {bk.totalPrice.toLocaleString()}</strong></div>
                    </div>
                  </div>
                ))}
              </div>

            </div>

          </div>

        </div>
      )}

      {/* CREATE USER MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative text-slate-900 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowCreateModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 text-xs font-bold p-1 bg-slate-50 rounded-full"
            >
              <X size={16} />
            </button>

            <div className="text-center mb-6">
              <h3 className="text-lg font-extrabold text-slate-900">Register New User Account</h3>
              <p className="text-slate-500 text-xs mt-1">Direct back-office registration bypass</p>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="E.g. Sharon Wambui"
                  value={createForm.fullName}
                  onChange={(e) => setCreateForm({ ...createForm, fullName: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:border-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="sharon@gmail.com"
                    value={createForm.email}
                    onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:border-slate-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Safaricom Phone *</label>
                  <input
                    type="text"
                    required
                    maxLength={10}
                    placeholder="0711223344"
                    value={createForm.phone}
                    onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:border-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Role Type *</label>
                  <select
                    value={createForm.role}
                    onChange={(e) => setCreateForm({ ...createForm, role: e.target.value as any })}
                    className="w-full border border-slate-200 bg-white rounded-lg p-2.5 text-xs focus:outline-none focus:border-slate-800 cursor-pointer"
                  >
                    <option value="client">Client</option>
                    <option value="cleaner">Cleaner</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Password *</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={createForm.password}
                    onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:border-slate-800"
                  />
                </div>
              </div>

              {createForm.role === "cleaner" && (
                <div className="space-y-3 border-t border-slate-100 pt-3 mt-1 animate-fade-in">
                  <span className="text-[10px] text-blue-600 font-extrabold uppercase block tracking-wider">Vetting Details configuration</span>
                  
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Professional Bio *</label>
                    <textarea
                      required
                      placeholder="Bio statements..."
                      value={createForm.bio}
                      onChange={(e) => setCreateForm({ ...createForm, bio: e.target.value })}
                      className="w-full border border-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:border-slate-800 resize-none"
                      rows={2}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Hourly rate (KES)</label>
                      <input
                        type="number"
                        value={createForm.hourlyRate}
                        onChange={(e) => setCreateForm({ ...createForm, hourlyRate: Number(e.target.value) })}
                        className="w-full border border-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:border-slate-800"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Base Location</label>
                      <select
                        value={createForm.location}
                        onChange={(e) => setCreateForm({ ...createForm, location: e.target.value })}
                        className="w-full border border-slate-200 bg-white rounded-lg p-2.5 text-xs focus:outline-none focus:border-slate-800 cursor-pointer"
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
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-xl cursor-pointer text-xs transition-colors mt-2"
              >
                Register & Verify Account
              </button>
            </form>
          </div>
        </div>
      )}

      {/* EDIT USER MODAL */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative text-slate-900 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setEditingUser(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 text-xs font-bold p-1 bg-slate-50 rounded-full"
            >
              <X size={16} />
            </button>

            <div className="text-center mb-6">
              <h3 className="text-lg font-extrabold text-slate-900">Modify User Profile</h3>
              <p className="text-slate-500 text-xs mt-1">Editing UID: <span className="font-mono">{editingUser.uid}</span></p>
            </div>

            <form onSubmit={handleSaveUser} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Full Legal Name *</label>
                <input
                  type="text"
                  required
                  value={editForm.fullName}
                  onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:border-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Safaricom Phone *</label>
                  <input
                    type="text"
                    required
                    maxLength={10}
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:border-slate-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">System Role *</label>
                  <select
                    value={editForm.role}
                    onChange={(e) => setEditForm({ ...editForm, role: e.target.value as any })}
                    className="w-full border border-slate-200 bg-white rounded-lg p-2.5 text-xs focus:outline-none focus:border-slate-800 cursor-pointer"
                  >
                    <option value="client">Client</option>
                    <option value="cleaner">Cleaner</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>

              {(editForm.role === "cleaner" || cleaners.some(c => c.userId === editingUser.uid)) && (
                <div className="space-y-3 border-t border-slate-100 pt-3 mt-1 animate-fade-in">
                  <span className="text-[10px] text-blue-600 font-extrabold uppercase block tracking-wider">Associated Cleaner Details</span>
                  
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Work Bio</label>
                    <textarea
                      required
                      value={editForm.bio}
                      onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                      className="w-full border border-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:border-slate-800 resize-none"
                      rows={2}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Hourly rate (KES)</label>
                      <input
                        type="number"
                        value={editForm.hourlyRate}
                        onChange={(e) => setEditForm({ ...editForm, hourlyRate: Number(e.target.value) })}
                        className="w-full border border-slate-200 rounded-lg p-2.5 text-xs focus:outline-none focus:border-slate-800"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Base Location</label>
                      <select
                        value={editForm.location}
                        onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                        className="w-full border border-slate-200 bg-white rounded-lg p-2.5 text-xs focus:outline-none focus:border-slate-800 cursor-pointer"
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
                className="w-full bg-emerald-700 hover:bg-emerald-650 text-white font-bold py-3 rounded-xl cursor-pointer text-xs transition-colors mt-2"
              >
                Save Account Updates
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
