/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, Cleaner } from "../types";
import { UserCheck, Shield, Sparkles, Navigation, CheckCircle2 } from "lucide-react";

interface RoleSwitcherProps {
  currentUser: User | null;
  onUserChange: (user: User, cleanerProfile?: Cleaner | null) => void;
}

export default function RoleSwitcher({ currentUser, onUserChange }: RoleSwitcherProps) {
  const [profiles, setProfiles] = useState<Array<{ uid: string; fullName: string; email: string; role: string; extra: string }>>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/profiles")
      .then((res) => res.json())
      .then((data) => setProfiles(data))
      .catch((err) => console.error("Error loading profiles:", err));
  }, []);

  const handleSelect = async (uid: string) => {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: profiles.find(p => p.uid === uid)?.email || "" }),
      });
      const data = await response.json();
      if (data.success) {
        onUserChange(data.user, data.cleaner);
        setIsOpen(false);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "admin":
        return <span className="bg-red-500/15 text-red-600 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1"><Shield size={10} /> Admin</span>;
      case "cleaner":
        return <span className="bg-blue-500/15 text-blue-600 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1"><Sparkles size={10} /> Cleaner</span>;
      default:
        return <span className="bg-emerald-500/15 text-emerald-600 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1"><UserCheck size={10} /> Client</span>;
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {/* Mini state button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white shadow-xl shadow-slate-900/40 rounded-full px-4 py-2.5 transition-all text-xs font-semibold border border-slate-800"
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        Demo Switcher: <strong className="text-emerald-400">{currentUser ? currentUser.fullName : "Guest"}</strong>
      </button>

      {isOpen && (
        <div className="absolute bottom-14 right-0 bg-white border border-slate-200 rounded-2xl w-80 shadow-2xl overflow-hidden text-slate-800 max-h-96 flex flex-col animate-slide-up">
          <div className="p-3 bg-slate-950 text-white font-medium text-xs flex justify-between items-center">
            <span className="flex items-center gap-1"><Navigation size={12} className="text-emerald-400" /> Switch Live Role & Account</span>
            <span className="text-[10px] text-slate-400">20 Clients + 10 Cleaners</span>
          </div>
          
          <div className="overflow-y-auto flex-1 divide-y divide-slate-100 max-h-72">
            {profiles.map((p) => {
              const isSelected = currentUser?.uid === p.uid;
              return (
                <button
                  key={p.uid}
                  onClick={() => handleSelect(p.uid)}
                  className={`w-full p-2.5 text-left text-xs transition-colors flex items-center justify-between hover:bg-slate-50 ${
                    isSelected ? "bg-emerald-50/60 hover:bg-emerald-50" : ""
                  }`}
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                      {p.fullName}
                      {isSelected && <CheckCircle2 size={12} className="text-emerald-500" />}
                    </span>
                    <span className="text-[10px] text-slate-500">{p.email}</span>
                    {p.extra && <span className="text-[10px] text-blue-600 font-medium">{p.extra}</span>}
                  </div>
                  <div>
                    {getRoleBadge(p.role)}
                  </div>
                </button>
              );
            })}
          </div>
          
          <div className="p-2.5 bg-slate-50 border-t border-slate-100 text-center text-[10px] text-slate-500 font-medium leading-tight">
            Click on any account to jump roles instantly. The whole interface will synchronize data.
          </div>
        </div>
      )}
    </div>
  );
}
