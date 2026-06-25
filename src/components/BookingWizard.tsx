/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, Cleaner, Service } from "../types";
import { 
  Sparkles, Calendar, Clock, MapPin, AlignLeft, ArrowLeft, ArrowRight, 
  Star, ShieldCheck, Check, CreditCard, Wallet, AlertCircle, ShoppingCart 
} from "lucide-react";

interface BookingWizardProps {
  currentUser: User;
  services: Service[];
  initialServiceId?: string | null;
  onBookingComplete: () => void;
}

export default function BookingWizard({ currentUser, services, initialServiceId, onBookingComplete }: BookingWizardProps) {
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  
  // Date and location inputs
  const [date, setDate] = useState("");
  const [time, setTime] = useState("09:00");
  const [selectedNeighbourhood, setSelectedNeighbourhood] = useState("");
  const [specificAddress, setSpecificAddress] = useState("");
  const [notes, setNotes] = useState("");

  // Cleaner list & recommended matching state
  const [cleaners, setCleaners] = useState<any[]>([]);
  const [selectedCleaner, setSelectedCleaner] = useState<any | null>(null);

  // Payment states
  const [paymentMethod, setPaymentMethod] = useState<"mpesa" | "card" | "wallet">("mpesa");
  const [mpesaPhone, setMpesaPhone] = useState(currentUser.phone || "0711223344");
  const [walletBalance, setWalletBalance] = useState(4800); // KES Starting Balance
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  
  // M-Pesa popups and checkout processing
  const [showMpesaPrompt, setShowMpesaPrompt] = useState(false);
  const [mpesaPin, setMpesaPin] = useState("");
  const [stkStatus, setStkStatus] = useState<"idle" | "initiating" | "prompting" | "verifying" | "success" | "error">("idle");
  const [stkMessage, setStkMessage] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Completed booking details
  const [createdBooking, setCreatedBooking] = useState<any | null>(null);
  const [createdPayment, setCreatedPayment] = useState<any | null>(null);

  const NAIROBI_HOODS = ["Kilimani", "Westlands", "Karen", "Kileleshwa", "Lavington", "South C", "Lang'ata", "Runda", "Muthaiga", "Ngong Road"];

  // Initialize selected service if coming from landing page
  useEffect(() => {
    if (initialServiceId) {
      const matched = services.find(s => s.serviceId === initialServiceId);
      if (matched) setSelectedService(matched);
    } else if (services.length > 0 && !selectedService) {
      setSelectedService(services[0]);
    }
  }, [initialServiceId, services]);

  // Load and calculate matching cleaners when step 2 completes
  useEffect(() => {
    if (step === 3 && selectedNeighbourhood) {
      setIsProcessing(true);
      fetch("/api/cleaners")
        .then(res => res.json())
        .then(data => {
          // Keep only approved cleaners
          const approved = data.filter((c: any) => c.verificationStatus === "approved" && c.isAvailable);
          
          // Recommendation Algorithm matching:
          // 1. Availability check (handled in filter)
          // 2. Distance sorting (We simulate distance. Cleaners with matching neighborhood get smaller distances. Rest get random distances).
          // 3. Sort by: Rating (descending) then Distance (ascending)
          const decorated = approved.map((cl: any) => {
            const isNear = cl.location.toLowerCase() === selectedNeighbourhood.toLowerCase();
            const simulatedDistance = isNear 
              ? Math.round((0.5 + Math.random() * 1.5) * 10) / 10 
              : Math.round((3.0 + Math.random() * 8.0) * 10) / 10;
            return {
              ...cl,
              distance: simulatedDistance
            };
          });

          // Sort formula: distance multiplier + rating power
          decorated.sort((a: any, b: any) => {
            // Priority: Higher Rating first, then Nearest Distance
            if (b.rating !== a.rating) {
              return b.rating - a.rating;
            }
            return a.distance - b.distance;
          });

          setCleaners(decorated);
          if (decorated.length > 0) {
            setSelectedCleaner(decorated[0]);
          }
          setIsProcessing(false);
        })
        .catch(err => {
          console.error(err);
          setIsProcessing(false);
        });
    }
  }, [step, selectedNeighbourhood]);

  // Handle total price calculation
  const getSubtotal = () => {
    if (!selectedService) return 0;
    // Base service cost + cleaner additive (or generic helper cost of 500 KES)
    const cleanerRate = selectedCleaner ? selectedCleaner.hourlyRate * 2 : 500;
    return selectedService.price + cleanerRate;
  };

  // Step Navigations
  const handleNextStep = () => {
    if (step === 1 && !selectedService) return;
    if (step === 2) {
      if (!date || !selectedNeighbourhood || !specificAddress) {
        alert("Please complete the required date, area, and address fields.");
        return;
      }
    }
    setStep(step + 1);
  };

  const handlePrevStep = () => {
    setStep(step - 1);
  };

  const handleFinalSubmitPayment = async () => {
    if (paymentMethod === "mpesa") {
      setStkStatus("initiating");
      setStkMessage("Initiating Secure STK Push Request on your device...");
      setShowMpesaPrompt(true);
      setMpesaPin("");
      
      // Simulate Safaricom Daraja API latency prior to displaying input prompt
      setTimeout(() => {
        setStkStatus("prompting");
        setStkMessage("Confirm KES payment via your device SIM Toolkit");
      }, 1500);
    } else {
      processBookingCreation();
    }
  };

  const processMpesaPin = () => {
    if (!mpesaPin || mpesaPin.length < 4) {
      alert("Please enter your 4-digit M-Pesa PIN.");
      return;
    }
    
    // Simulate mobile verification step
    setStkStatus("verifying");
    setStkMessage("Verifying PIN with Safaricom and resolving callback validation hook...");
    
    setTimeout(async () => {
      const isOk = await processBookingCreation();
      if (isOk) {
        setStkStatus("success");
        setTimeout(() => {
          setShowMpesaPrompt(false);
          setStkStatus("idle");
          setMpesaPin("");
          setStep(5);
        }, 1200);
      } else {
        setStkStatus("error");
      }
    }, 2500);
  };

  const processBookingCreation = async (): Promise<boolean> => {
    setIsProcessing(true);
    
    const apiPayload = {
      clientId: currentUser.uid,
      serviceId: selectedService?.serviceId,
      scheduledAt: `${date}T${time}:00`,
      address: `${specificAddress}, ${selectedNeighbourhood} Nairobi`,
      notes: notes,
      cleanerId: selectedCleaner?.cleanerId || null,
      method: paymentMethod
    };

    try {
      // 1. Submit Payment simulation backend
      if (paymentMethod === "mpesa") {
        await fetch("/api/payments/mpesa-push", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone: mpesaPhone,
            amount: getSubtotal(),
            bookingId: "temp"
          })
        });
      }

      // 2. Submit Booking
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(apiPayload)
      });
      const data = await response.json();
      
      if (data.success) {
        setCreatedBooking(data.booking);
        setCreatedPayment(data.payment);
        return true;
      } else {
        alert(data.error || "An error occurred while finishing booking.");
        return false;
      }
    } catch (err) {
      console.error(err);
      alert("Server connection failed.");
      return false;
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 md:px-8 bg-slate-50 min-h-[80vh] flex flex-col justify-start">
      
      {/* Wizard Header Status Bar */}
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2 justify-center">
          <Sparkles className="text-emerald-500 animate-pulse" /> Schedule Premium Cleaning Service
        </h2>
        <p className="text-slate-500 text-xs mt-1">Configure parameters, match professionals, pay securely.</p>

        {/* Wizard Progression Stepper */}
        <div className="flex items-center justify-between max-w-xl mx-auto mt-8 relative">
          <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-slate-200 -z-10 transform -translate-y-1/2"></div>
          
          {[
            { id: 1, label: "Service" },
            { id: 2, label: "Schedule" },
            { id: 3, label: "Cleaner" },
            { id: 4, label: "Checkout" },
            { id: 5, label: "Success" }
          ].map((item) => (
            <div key={item.id} className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border transition-all ${
                step >= item.id 
                  ? "bg-slate-900 border-slate-900 text-emerald-400 font-extrabold shadow" 
                  : "bg-white border-slate-300 text-slate-400"
              }`}>
                {step > item.id ? <Check size={12} className="text-emerald-400" /> : item.id}
              </div>
              <span className={`text-[10px] font-bold mt-1 tracking-tight ${
                step >= item.id ? "text-slate-900" : "text-slate-400"
              }`}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Wizard Content Card */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm flex-1 flex flex-col justify-between">
        
        {/* STEP 1: CHOOSE SERVICE */}
        {step === 1 && (
          <div className="animate-fade-in flex-1">
            <h3 className="text-base font-extrabold text-slate-900 mb-4 tracking-tight">Step 1: Select Cleaning Level</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {services.map((srv) => {
                const isSelected = selectedService?.serviceId === srv.serviceId;
                return (
                  <button
                    key={srv.serviceId}
                    onClick={() => setSelectedService(srv)}
                    className={`p-5 rounded-2xl text-left border transition-all flex flex-col justify-between cursor-pointer ${
                      isSelected 
                        ? "border-slate-900 bg-emerald-50/20 shadow-sm" 
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="font-bold text-slate-900 text-sm block">{srv.name}</span>
                        {isSelected && <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full text-[9px] font-bold">Selected</span>}
                      </div>
                      <p className="text-[11px] text-slate-600 mt-2 leading-relaxed">{srv.description}</p>
                    </div>
                    <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between w-full">
                      <span className="text-[10px] text-slate-500">Avg: {srv.duration}</span>
                      <strong className="text-sm font-extrabold text-slate-900">KES {srv.price.toLocaleString()}</strong>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2: SELECT DATE, TIME, NEIGHBOURHOOD, ADDRESS */}
        {step === 2 && (
          <div className="animate-fade-in flex-1 space-y-6">
            <h3 className="text-base font-extrabold text-slate-900 tracking-tight">Step 2: Schedule & Delivery location</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Date selection */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5"><Calendar size={14} className="text-emerald-600" /> Preferred Date *</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:border-slate-900"
                />
              </div>

              {/* Time selection */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5"><Clock size={14} className="text-emerald-600" /> Arrival Time *</label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:border-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Neighborhood selection */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5"><MapPin size={14} className="text-emerald-600" /> Nairobi Estate / Neighbourhood *</label>
                <select
                  value={selectedNeighbourhood}
                  onChange={(e) => setSelectedNeighbourhood(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:border-slate-900 bg-white"
                >
                  <option value="">-- Choose Neighborhood --</option>
                  {NAIROBI_HOODS.map(hood => (
                    <option key={hood} value={hood}>{hood}</option>
                  ))}
                </select>
              </div>

              {/* Specific Delivery Address */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5"><MapPin size={14} className="text-emerald-600" /> Appt, House Number & Street Address *</label>
                <input
                  type="text"
                  placeholder="e.g. House 4B, Sunflower Court, Rosewood Avenue"
                  value={specificAddress}
                  onChange={(e) => setSpecificAddress(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:border-slate-900"
                />
              </div>
            </div>

            {/* Custom cleaning notes */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5"><AlignLeft size={14} className="text-emerald-600" /> Specific Instructions or Access details</label>
              <textarea
                placeholder="Ex. Wash the kitchen stove thoroughly, eco detergent needed, keys under clean welcome mat..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="w-full border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:border-slate-900 resize-none"
              />
            </div>
          </div>
        )}

        {/* STEP 3: MATCHING AND SELECT CLEANER */}
        {step === 3 && (
          <div className="animate-fade-in flex-1">
            <h3 className="text-base font-extrabold text-slate-900 mb-2 tracking-tight">Step 3: Choose Vetted Specialist</h3>
            <p className="text-slate-500 text-[11px] mb-6 leading-relaxed">
              Based on your address in <span className="font-semibold text-slate-900">{selectedNeighbourhood}</span>, we matched the following available cleaners. Sorted by: <strong className="text-slate-950 font-bold">Highest Ratings & Closeness</strong>.
            </p>

            {isProcessing ? (
              <div className="py-12 text-center text-xs text-slate-500">Searching matching database cleaners...</div>
            ) : cleaners.length === 0 ? (
              <div className="py-12 text-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-6">
                <AlertCircle className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <h4 className="text-xs font-bold text-slate-900">No Cleaners found nearby</h4>
                <p className="text-[11px] text-slate-500 mt-1 max-w-sm mx-auto">We couldn't connect exact matches in this region who are available. Please switch estates using the Back button or toggle other available cleaners.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
                {cleaners.map((cl) => {
                  const isSelected = selectedCleaner?.cleanerId === cl.cleanerId;
                  const score = cl.rating;
                  return (
                    <div
                      key={cl.cleanerId}
                      onClick={() => setSelectedCleaner(cl)}
                      className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between cursor-pointer ${
                        isSelected 
                          ? "border-slate-900 bg-emerald-50/10 shadow-sm"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <img
                          src={cl.profilePhoto}
                          alt={cl.fullName}
                          className="w-12 h-12 rounded-full object-cover border-2 border-slate-200 shadow-sm"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h4 className="text-xs font-bold text-slate-900">{cl.fullName}</h4>
                            <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full text-[9px] font-semibold flex items-center gap-0.5 border border-emerald-100"><ShieldCheck size={10} /> Verified</span>
                          </div>
                          
                          <p className="text-[10px] text-slate-500 mt-1 line-clamp-1">{cl.bio}</p>
                          
                          <div className="flex items-center gap-3 mt-1.5 text-[10px] text-slate-500 font-medium">
                            <span className="flex items-center gap-0.5 text-amber-500 font-bold"><Star size={12} className="fill-amber-500 text-amber-500" /> {cl.rating} ({cl.totalJobs} jobs)</span>
                            <span>•</span>
                            <span className="text-slate-800 font-bold">{cl.location}</span>
                            <span>•</span>
                            <span className="text-emerald-600 font-bold">{cl.distance} km away</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-end justify-between sm:justify-center border-t sm:border-0 border-slate-100 mt-4 sm:mt-0 pt-3 sm:pt-0">
                        <div className="text-right">
                          <span className="text-[9px] text-slate-500 block uppercase font-semibold">Hourly Rate</span>
                          <span className="text-xs font-bold text-slate-900">KES {cl.hourlyRate.toLocaleString()}/hr</span>
                        </div>
                        {isSelected && (
                          <span className="bg-slate-900 text-emerald-400 p-1 rounded-full text-[9px] hidden sm:block mt-2 font-bold uppercase px-2">Chosen</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* STEP 4: CHECKOUT PAYMENT SELECTION & GATEWAY */}
        {step === 4 && (
          <div className="animate-fade-in flex-1">
            <h3 className="text-base font-extrabold text-slate-900 mb-6 tracking-tight">Step 4: Safe Check-Out Gateway</h3>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Payment Methods */}
              <div className="lg:col-span-7 space-y-4">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Choose Payment Channel</span>
                
                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => setPaymentMethod("mpesa")}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      paymentMethod === "mpesa" 
                        ? "border-emerald-500 bg-emerald-50/20 shadow-sm" 
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <span className="w-3 h-3 rounded-full bg-[#38b000] border border-[#38b000] block mb-1"></span>
                    <span className="font-bold text-[11px] text-slate-900">M-PESA Push</span>
                  </button>

                  <button
                    onClick={() => setPaymentMethod("card")}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      paymentMethod === "card" 
                        ? "border-slate-900 bg-slate-55/20 shadow-sm" 
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <CreditCard size={18} className="text-slate-700" />
                    <span className="font-bold text-[11px] text-slate-900">Credit Card</span>
                  </button>

                  <button
                    onClick={() => setPaymentMethod("wallet")}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      paymentMethod === "wallet" 
                        ? "border-slate-900 bg-slate-55/20 shadow-sm" 
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <Wallet size={18} className="text-slate-700" />
                    <span className="font-bold text-[11px] text-slate-900">CC Wallet</span>
                  </button>
                </div>

                {/* Sub-form for selected payment */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
                  {paymentMethod === "mpesa" && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="bg-[#38b000] text-white px-2 py-0.5 rounded text-[10px] font-bold">M-PESA DARAJA</span>
                        <span className="text-[10px] text-slate-500 font-semibold">Automatic STK Pop-Up Simulator</span>
                      </div>
                      
                      <div>
                        <label className="text-[11px] font-bold text-slate-700 block mb-1">Safaricom Mobile Number *</label>
                        <input
                          type="text"
                          value={mpesaPhone}
                          onChange={(e) => setMpesaPhone(e.target.value)}
                          placeholder="e.g. 0711223344"
                          className="w-full border border-slate-200 bg-white rounded-lg p-2.5 text-xs focus:outline-none focus:border-slate-900"
                        />
                      </div>
                      <p className="text-[10px] text-slate-500 leading-relaxed">
                        A simulated M-Pesa push command will be triggered to this number. You will receive an prompt modal on your dashboard to complete simulation.
                      </p>
                    </div>
                  )}

                  {paymentMethod === "card" && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="bg-slate-900 text-white px-2 py-0.5 rounded text-[10px] font-bold">SECURE STRIPE</span>
                        <span className="text-[10px] text-slate-500 font-semibold">MasterCard / Visa Simulator</span>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="sm:col-span-2">
                          <label className="text-[11px] font-bold text-slate-700 block mb-1">Cardholder Name</label>
                          <input
                            type="text"
                            placeholder="Sharon Wambui"
                            value={cardName}
                            onChange={(e) => setCardName(e.target.value)}
                            className="w-full border border-slate-200 bg-white rounded-lg p-2.5 text-xs focus:outline-none focus:border-slate-900"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-700 block mb-1">Card Number</label>
                          <input
                            type="text"
                            placeholder="4000 1234 5678 9010"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            className="w-full border border-slate-200 bg-white rounded-lg p-2.5 text-xs focus:outline-none focus:border-slate-900"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[11px] font-bold text-slate-700 block mb-1">Expiry</label>
                            <input
                              type="text"
                              placeholder="12/28"
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(e.target.value)}
                              className="w-full border border-slate-200 bg-white rounded-lg p-2.5 text-xs focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-bold text-slate-700 block mb-1">CVV</label>
                            <input
                              type="password"
                              placeholder="***"
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value)}
                              className="w-full border border-slate-200 bg-white rounded-lg p-2.5 text-xs focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === "wallet" && (
                    <div className="space-y-2 text-slate-900">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Available Wallet Balance</span>
                      <div className="text-xl font-extrabold">KES {walletBalance.toLocaleString()}</div>
                      <div className="bg-emerald-50 text-emerald-800 text-[10px] rounded p-2 flex items-center gap-1">
                        <Check size={12} /> Balance matches cost perfectly. Disburses held money safely.
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Order summary */}
              <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-6 h-fit text-slate-950">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-4 flex items-center gap-1.5"><ShoppingCart size={14} /> Service Recapitulate</span>
                
                <div className="space-y-3 divide-y divide-slate-200/60">
                  <div className="pb-3 text-xs leading-loose">
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>{selectedService?.name}</span>
                      <span>KES {selectedService?.price.toLocaleString()}</span>
                    </div>
                    {selectedCleaner && (
                      <div className="flex justify-between text-slate-600 mt-1">
                        <span>Specialist ({selectedCleaner.fullName})</span>
                        <span>KES {(selectedCleaner.hourlyRate * 2).toLocaleString()}</span>
                      </div>
                    )}
                  </div>

                  <div className="py-3 text-xs text-slate-600 space-y-1">
                    <div className="flex justify-between">
                      <span>Service Duration</span>
                      <span className="font-semibold text-slate-900">{selectedService?.duration}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Est Distance</span>
                      <span className="font-semibold text-slate-900">{selectedCleaner ? `${selectedCleaner.distance} km` : "Custom matching"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Date & Hour</span>
                      <span className="font-semibold text-slate-900">{date} • {time}</span>
                    </div>
                  </div>

                  <div className="pt-3 flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-900">Total KES Amount</span>
                    <span className="text-lg font-bold text-emerald-600">KES {getSubtotal().toLocaleString()}</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* STEP 5: BOOKING SUCCESS CONFIRMATION SUMMARY */}
        {step === 5 && createdBooking && (
          <div className="animate-fade-in flex-1 text-center py-6 max-w-lg mx-auto flex flex-col justify-center items-center">
            <div className="w-14 h-14 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 border-2 border-emerald-200 shadow-sm mb-6">
              <Check size={28} className="stroke-[3]" />
            </div>

            <h3 className="text-xl font-bold text-slate-900">Booking Confirmed! 🎉</h3>
            <p className="text-slate-600 text-xs mt-2 leading-relaxed">
              Congratulations! Your request has been logged successfully and our cleaner has been scheduled.
            </p>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 my-6 w-full text-left font-sans text-xs space-y-2.5 text-slate-800">
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Booking Reference ID:</span>
                <strong className="text-slate-950 font-bold">{createdBooking.bookingId}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Assigned Pro:</span>
                <strong className="text-slate-950 font-bold">{selectedCleaner?.fullName || "Awaiting Auto-Match"}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Scheduled Calendar Hour:</span>
                <strong className="text-slate-950 font-bold">{date} • {time}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Delivery Address:</span>
                <strong className="text-slate-950 font-bold text-right line-clamp-1 truncate max-w-[200px]">{createdBooking.address}</strong>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200">
                <span className="text-slate-500 font-medium">Billing Transaction Ref:</span>
                <strong className="text-emerald-600 font-bold tracking-wider">{createdPayment?.transactionRef || "SIMUL_LNM"}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Billing Status:</span>
                <span className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-2.5 py-0.5 rounded text-[10px] font-bold">SUCCESS (PAID)</span>
              </div>
            </div>

            <p className="text-[10px] text-slate-500 italic mb-2">
              You can track cleaner status timeline live from your client portal.
            </p>

            <button
              onClick={onBookingComplete}
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-lg transition-colors cursor-pointer w-full"
            >
              Monitor from Client Dashboard
            </button>
          </div>
        )}

        {/* Action Button Navigation Controls: Step 1-4 */}
        {step < 5 && (
          <div className="flex items-center justify-between border-t border-slate-100 pt-6 mt-8">
            <button
              onClick={handlePrevStep}
              disabled={step === 1}
              className={`flex items-center gap-1 text-slate-600 hover:text-slate-900 text-xs font-semibold cursor-pointer ${
                step === 1 ? "opacity-0 pointer-events-none" : ""
              }`}
            >
              <ArrowLeft size={16} /> Back
            </button>

            {step < 4 ? (
              <button
                onClick={handleNextStep}
                disabled={step === 3 && !selectedCleaner}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-6 py-3.5 rounded-xl flex items-center gap-1 cursor-pointer transition-colors"
              >
                Proceed <ArrowRight size={16} />
              </button>
            ) : (
              <button
                onClick={handleFinalSubmitPayment}
                disabled={isProcessing}
                className="bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-500/20 text-slate-950 font-extrabold text-xs px-8 py-3.5 rounded-xl flex items-center gap-2 cursor-pointer transition-colors"
              >
                Confirm & Pay KES {getSubtotal().toLocaleString()}
              </button>
            )}
          </div>
        )}

      </div>

      {/* MPESA POPUP SIMULATOR MODAL (HIGH FIDELITY) */}
      {showMpesaPrompt && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#1f1f1f] rounded-[32px] border border-slate-800 shadow-2xl p-6 max-w-[340px] w-full text-white font-sans flex flex-col justify-between animate-slide-up select-none ring-4 ring-emerald-500/10">
            
            {/* Top Bar Simulating Phone UI / Safaricom branding */}
            <div className="flex justify-between items-center pb-4 border-b border-white/10">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-[#38b000]"></div>
                <span className="text-[11px] font-extrabold tracking-wider text-[#38b050]">M-PESA DARAJA PUSH</span>
              </div>
              <span className="text-[9px] font-mono text-slate-400 bg-white/5 px-2 py-0.5 rounded">SIMULATOR</span>
            </div>

            {/* STK STAGES CONTAINER */}
            {stkStatus === "initiating" && (
              <div className="my-8 space-y-5 text-center flex flex-col items-center">
                <div className="relative flex items-center justify-center">
                  <div className="w-16 h-16 border-2 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
                  <span className="absolute text-xs text-[#38b000] font-black">MP</span>
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-[#38b000] uppercase tracking-wider">Sending STK Push Prompt...</h4>
                  <p className="text-slate-400 text-[11px] mt-2 leading-relaxed">
                    Connecting to M-Pesa API G2 Gateway. Standard regulatory secure prompt request is flying to:
                  </p>
                  <p className="font-mono text-white text-xs font-bold mt-1.5 bg-black/40 px-3 py-1 rounded-lg border border-white/5 inline-block">
                    {mpesaPhone}
                  </p>
                </div>
                <div className="text-[10px] text-slate-500">
                  Please hold your device unlock screen open.
                </div>
              </div>
            )}

            {stkStatus === "prompting" && (
              <div className="my-6 space-y-4 text-center">
                <div className="w-12 h-12 bg-[#38b000]/10 border border-[#38b000]/30 rounded-full flex items-center justify-center mx-auto mb-2 text-[#38b000] font-extrabold text-lg shadow-inner">
                  M
                </div>
                <h4 className="text-sm font-black text-[#5df02a] tracking-wide">M-PESA SIM TOOLKIT</h4>
                
                <div className="bg-black/50 border border-white/15 rounded-2xl p-4 text-xs leading-relaxed space-y-2 text-left relative overflow-hidden">
                  <div className="absolute right-3 top-3 w-3 h-3 rounded-full bg-[#38b000]/20 animate-ping"></div>
                  <p className="text-slate-300">Do you want to disburse</p>
                  <p className="text-lg font-black text-white">KES {getSubtotal().toLocaleString()}</p>
                  <p className="text-slate-300">to</p>
                  <p className="font-extrabold text-[#38b000] text-sm">Clean Connect Limited?</p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-extrabold text-slate-400 block tracking-wider text-left pl-1">
                    Enter your secure 4-Digit M-Pesa PIN
                  </label>
                  <input
                    type="password"
                    maxLength={4}
                    value={mpesaPin}
                    onChange={(e) => setMpesaPin(e.target.value.replace(/\D/g, ""))}
                    placeholder="✱ ✱ ✱ ✱"
                    autoFocus
                    className="w-full text-center tracking-[16px] text-lg font-black bg-black/60 border border-white/20 p-3 rounded-2xl focus:outline-none focus:border-[#38b000] focus:ring-2 focus:ring-[#38b000]/20 text-white transition-all shadow-inner"
                  />
                </div>
              </div>
            )}

            {stkStatus === "verifying" && (
              <div className="my-8 space-y-5 text-center flex flex-col items-center">
                <div className="relative flex items-center justify-center">
                  <div className="w-16 h-16 border-2 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
                  <div className="absolute w-12 h-12 bg-[#38b000]/10 rounded-full flex items-center justify-center text-[#5df02a] font-bold text-xs">
                    PIN
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-white">Verifying Transaction PIN...</h4>
                  <p className="text-slate-400 text-[11px] mt-2 leading-relaxed">
                    Secure handshake is running. Standard authentication response (C2B Escrow payload mapping) is resolving on the Daraja API endpoint.
                  </p>
                </div>
                <div className="w-full bg-black/40 p-2.5 rounded-xl text-[10px] font-mono text-slate-400 flex items-center gap-1.5 justify-center border border-white/5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  STK_CALLBACK: WAITING_CONFIRMATION
                </div>
              </div>
            )}

            {stkStatus === "success" && (
              <div className="my-8 space-y-5 text-center flex flex-col items-center animate-fade-in">
                <div className="w-14 h-14 bg-[#38b000]/10 border border-[#38b000]/35 text-[#5df02a] rounded-full flex items-center justify-center mb-1">
                  <Check size={28} className="stroke-[3]" />
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-[#5df02a]">Payment Confirmed!</h4>
                  <p className="text-slate-300 text-[11px] mt-1.5">
                    M-Pesa validation hook completed. Creating reservation...
                  </p>
                </div>
              </div>
            )}

            {stkStatus === "error" && (
              <div className="my-8 space-y-5 text-center flex flex-col items-center animate-fade-in">
                <div className="w-14 h-14 bg-red-950/35 border border-red-500/35 text-red-500 rounded-full flex items-center justify-center mb-1">
                  <AlertCircle size={28} />
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-red-500">Transaction Failed</h4>
                  <p className="text-slate-400 text-[11px] mt-1.5">
                    Either the callback timed out or an incorrect M-Pesa PIN was provided. Please retry.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setStkStatus("prompting");
                    setMpesaPin("");
                  }}
                  className="bg-white/10 hover:bg-white/15 text-white text-xs px-4 py-2 rounded-lg font-semibold"
                >
                  Retry Enter PIN
                </button>
              </div>
            )}

            {/* Simulated Prompt Actions, only visible when prompting */}
            {stkStatus === "prompting" && (
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowMpesaPrompt(false);
                    setStkStatus("idle");
                  }}
                  className="flex-1 bg-white/5 hover:bg-white/10 hover:text-white text-slate-300 py-3 rounded-2xl text-xs font-semibold hover:border-white/10 transition-colors border border-transparent"
                >
                  Cancel
                </button>
                <button
                  onClick={processMpesaPin}
                  disabled={mpesaPin.length < 4}
                  className="flex-1 bg-[#38b000] hover:bg-[#349e00] text-slate-950 disabled:opacity-50 disabled:cursor-not-allowed py-3 rounded-2xl font-black text-xs shadow-lg shadow-emerald-950/20 transition-all cursor-pointer"
                >
                  Send PIN
                </button>
              </div>
            )}
            
            <span className="text-[9px] text-slate-400 text-center block mt-3">Safaricom Daraja Sandbox Simulation Mode</span>

          </div>
        </div>
      )}

    </div>
  );
}
