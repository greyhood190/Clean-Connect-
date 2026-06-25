/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Sparkles, Home, Briefcase, LogOut, Truck, Hammer, ShieldCheck, 
  Lock, CheckCircle2, PhoneCall, Star, ArrowRight, UserPlus, Calendar
} from "lucide-react";

interface Service {
  serviceId: string;
  name: string;
  description: string;
  price: number;
  duration: string;
  icon: string;
}

interface LandingPageProps {
  services: Service[];
  onBookNow: (selectedServiceId?: string) => void;
  onBecomeCleaner: () => void;
}

export default function LandingPage({ services, onBookNow, onBecomeCleaner }: LandingPageProps) {
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  const testimonials = [
    {
      name: "Sharon Wambui",
      location: "Kilimani, Nairobi",
      text: "Clean Connect saved my office move-out! The cleaner was incredibly professional and deep-cleaned the carpets perfectly. The landlord returned my full deposit. The simulated M-Pesa payment was incredibly fast!",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120"
    },
    {
      name: "Geoffrey Mutua",
      location: "Westlands, Nairobi",
      text: "As a busy executive, finding reliable help in Nairobi is a nightmare. This platform connects you with vetted cleaners instantly. My home cleaning was immaculate. Will definitely set up a weekly subscription.",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120"
    },
    {
      name: "Evelyne Adhiambo",
      location: "Karen, Nairobi",
      text: "The post-construction cleanup service was worth every Kenyan Shilling. Dust can be so stubborn, but the team scrubbed everything down to the window glazes. Highly skilled professionals!",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120"
    }
  ];

  const getServiceIcon = (iconName: string) => {
    switch (iconName) {
      case "Home": return <Home className="w-6 h-6 text-emerald-600" />;
      case "Briefcase": return <Briefcase className="w-6 h-6 text-emerald-600" />;
      case "Sparkles": return <Sparkles className="w-6 h-6 text-emerald-600" />;
      case "Truck": return <Truck className="w-6 h-6 text-emerald-600" />;
      case "LogOut": return <LogOut className="w-6 h-6 text-emerald-600" />;
      case "Hammer": return <Hammer className="w-6 h-6 text-emerald-600" />;
      default: return <Sparkles className="w-6 h-6 text-emerald-600" />;
    }
  };

  return (
    <div className="w-full flex flex-col min-h-screen bg-slate-50 text-slate-950 font-sans">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-900 text-white pt-24 pb-20 px-4 md:px-8">
        {/* Ambient grids */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-emerald-800/20 via-slate-900/40 to-slate-900 opacity-80 pointer-events-none"></div>
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-slate-50 to-transparent pointer-events-none"></div>
        
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          <div className="lg:col-span-7 flex flex-col gap-6 text-left">
            <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-400/20 px-3.5 py-1.5 rounded-full text-emerald-400 text-xs font-semibold w-fit self-start animate-fade-in">
              <Sparkles size={14} /> Vetted & Verified Cleaners in Kenya
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Book Trusted <span className="text-emerald-400">Professional Cleaners</span> Instantly
            </h1>
            
            <p className="text-slate-300 text-base md:text-lg max-w-xl">
              Nairobi's premium two-sided marketplace matching busy households and offices with vetted cleaners. Secure transactions via simulated M-Pesa.
            </p>

            <div className="flex flex-wrap gap-4 mt-2">
              <button
                onClick={() => onBookNow()}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-8 py-3.5 rounded-xl shadow-lg shadow-emerald-500/25 transition-all flex items-center gap-2 group text-sm cursor-pointer"
              >
                Book Clean Now
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </button>
              
              <button
                onClick={onBecomeCleaner}
                className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-6 py-3.5 rounded-xl border border-slate-700 hover:border-slate-600 transition-all flex items-center gap-2 text-sm cursor-pointer"
              >
                <UserPlus size={16} className="text-emerald-400" />
                Become a Cleaner
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-6 pt-8 mt-4 border-t border-slate-800 self-start w-full max-w-md">
              <div>
                <span className="block text-2xl font-bold text-white">1,500+</span>
                <span className="text-xs text-slate-400">Services Completed</span>
              </div>
              <div>
                <span className="block text-2xl font-bold text-emerald-400">4.9★</span>
                <span className="text-xs text-slate-400">Average Rating</span>
              </div>
              <div>
                <span className="block text-2xl font-bold text-white">100%</span>
                <span className="text-xs text-slate-400">Verified Cleaners</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative hidden lg:block">
            <div className="aspect-square w-full rounded-3xl overflow-hidden shadow-2xl relative border-4 border-slate-800 group">
              <img
                src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=600"
                alt="Professional Cleaning"
                className="object-cover w-full h-full transform group-hover:scale-105 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80"></div>
              
              {/* Floating review card */}
              <div className="absolute bottom-6 left-6 right-6 bg-slate-900/90 backdrop-blur-md border border-slate-700 p-4 rounded-2xl flex items-center gap-3">
                <img 
                  src="https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&q=80&w=80" 
                  className="w-10 h-10 rounded-full object-cover border border-emerald-400" 
                  referrerPolicy="no-referrer"
                  alt="Verified Cleaner"
                />
                <div>
                  <div className="flex gap-0.5 mb-1">
                    {[1,2,3,4,5].map(n => <Star key={n} size={11} className="fill-emerald-400 text-emerald-400" />)}
                  </div>
                  <h4 className="text-xs font-semibold text-white">Faith Mutua</h4>
                  <p className="text-[10px] text-slate-300">Clean Connect Elite Cleaner • Kilimani</p>
                </div>
                <div className="ml-auto bg-emerald-500/15 border border-emerald-400 px-2.5 py-1 rounded text-[10px] font-bold text-emerald-400 uppercase tracking-widest">
                  Verified
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 px-4 md:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-emerald-600 font-bold text-xs uppercase tracking-wider block mb-2">Our Specialized Offerings</span>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900">
            Tailored Professional Cleaning Services
          </h2>
          <p className="text-slate-600 mt-2 text-sm md:text-base">
            Select standard recurring plans or intensive deep scrubbing packages. No hidden terms, absolute clarity in rates.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service) => (
            <div
              key={service.serviceId}
              className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group hover:border-slate-300"
            >
              <div className="flex flex-col gap-4">
                <div className="bg-emerald-50 rounded-xl p-3 w-12 h-12 flex items-center justify-center group-hover:bg-emerald-500/10 transition-colors">
                  {getServiceIcon(service.icon)}
                </div>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                  {service.name}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {service.description}
                </p>
              </div>
              
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold block">Starting from</span>
                  <span className="text-base font-bold text-slate-900">KES {service.price.toLocaleString()}</span>
                </div>
                <button
                  onClick={() => onBookNow(service.serviceId)}
                  className="bg-slate-900 hover:bg-emerald-600 text-white font-semibold text-xs px-4 py-2 rounded-lg transition-colors cursor-pointer"
                >
                  Book Now
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-white border-y border-slate-200/80 py-20 px-4 md:px-8">
        <div className="max-w-7xl mx-auto w-full">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-emerald-600 font-bold text-xs uppercase tracking-wider block mb-2">Simplicity First</span>
            <h2 className="text-3xl font-extrabold text-slate-900">How It Works</h2>
            <p className="text-slate-500 text-xs md:text-sm mt-2">Get high-performance sweeping and cleaning in three easy steps.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center px-4">
              <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center font-bold text-lg border-2 border-emerald-200 shadow-sm mb-4">
                1
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Choose Service</h3>
              <p className="text-xs text-slate-600">
                Pick from our six specialized, fully itemized home/office cleaning packages according to your space needs.
              </p>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center px-4">
              <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center font-bold text-lg border-2 border-emerald-200 shadow-sm mb-4">
                2
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Select Cleaner</h3>
              <p className="text-xs text-slate-600">
                Compare verified professional cleaners. Filter by distance in Nairobi, rating metrics, and reviews.
              </p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center px-4">
              <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center font-bold text-lg border-2 border-emerald-200 shadow-sm mb-4">
                3
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Enjoy Clean Space</h3>
              <p className="text-xs text-slate-600">
                Confirm seamlessly via instant STK M-Pesa. Cleaner arrives promptly with premium detergents. Enjoy the glow!
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Trust & Safety Section */}
      <section className="py-20 px-4 md:px-8 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <span className="text-emerald-600 font-bold text-xs uppercase tracking-wider">Uncompromising Trust</span>
            <h2 className="text-3xl font-extrabold text-slate-900 leading-tight">
              Safety is our absolute priority
            </h2>
            <p className="text-slate-600 text-xs md:text-sm">
              We understand you are inviting professionals into your private sanctuary. That's why Clean Connect works with local authorities to run rigorous verification checks.
            </p>
            
            <ul className="flex flex-col gap-3">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" size={16} />
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Background Checked Cleaners</h4>
                  <p className="text-[11px] text-slate-500">Every cleaner must upload valid Certificates of Good Conduct and National Identification docs.</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" size={16} />
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Secure Payments & Escrow Flow</h4>
                  <p className="text-[11px] text-slate-500">Payments are safely secured, held in platform escrow, and only disbursed to the cleaner once client confirms perfect completion.</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-1"></div>

          {/* Trust Blocks Grid */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <div className="bg-emerald-50 rounded-lg p-2.5 w-10 h-10 flex items-center justify-center mb-4">
                <ShieldCheck className="text-emerald-600" size={20} />
              </div>
              <h4 className="text-sm font-bold text-slate-900 mb-1">Verified Professionals</h4>
              <p className="text-xs text-slate-500 leading-relaxed">Only cleaners with authenticated phone lines and background clearances are recommendations eligible.</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <div className="bg-emerald-50 rounded-lg p-2.5 w-10 h-10 flex items-center justify-center mb-4">
                <Lock className="text-emerald-600" size={20} />
              </div>
              <h4 className="text-sm font-bold text-slate-900 mb-1">Secure KES Payments</h4>
              <p className="text-xs text-slate-500 leading-relaxed">Simulated M-Pesa STK prompts and secure cards guarantee data remains completely confidential.</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <div className="bg-emerald-50 rounded-lg p-2.5 w-10 h-10 flex items-center justify-center mb-4">
                <CheckCircle2 className="text-emerald-600" size={20} />
              </div>
              <h4 className="text-sm font-bold text-slate-900 mb-1">Background Checks</h4>
              <p className="text-xs text-slate-500 leading-relaxed">Platform admins continuously vet reviews and monitor cleaner ratings and behavioral feedback.</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <div className="bg-emerald-50 rounded-lg p-2.5 w-10 h-10 flex items-center justify-center mb-4">
                <PhoneCall className="text-emerald-600" size={20} />
              </div>
              <h4 className="text-sm font-bold text-slate-900 mb-1">Customer Support</h4>
              <p className="text-xs text-slate-500 leading-relaxed">Our support hub operates continuously to resolve bookings, address details, or cleaner arrival issues.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Carousel Section */}
      <section className="bg-slate-900 text-white py-20 px-4 md:px-8">
        <div className="max-w-4xl mx-auto w-full text-center flex flex-col items-center">
          <span className="text-emerald-400 font-bold text-xs uppercase tracking-wider mb-2">Success Stories</span>
          <h2 className="text-2xl md:text-3xl font-extrabold mb-10">Client Testimonials</h2>
          
          <div className="bg-slate-850 border border-slate-800 p-8 rounded-3xl relative w-full mb-6">
            <div className="flex gap-1 mb-4 justify-center">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} size={16} className="fill-emerald-400 text-emerald-400" />
              ))}
            </div>
            
            <p className="text-slate-200 text-sm md:text-base leading-relaxed italic mb-6">
              "{testimonials[activeTestimonial].text}"
            </p>
            
            <div className="flex items-center justify-center gap-3">
              <img
                src={testimonials[activeTestimonial].avatar}
                alt="Client"
                className="w-12 h-12 rounded-full object-cover border border-emerald-400"
                referrerPolicy="no-referrer"
              />
              <div className="text-left">
                <h4 className="text-xs font-bold text-white">{testimonials[activeTestimonial].name}</h4>
                <p className="text-[10px] text-slate-400">{testimonials[activeTestimonial].location}</p>
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-2">
            {testimonials.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTestimonial(idx)}
                className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${
                  activeTestimonial === idx ? "bg-emerald-400 w-6" : "bg-slate-700"
                }`}
                aria-label={`Go to slide ${idx+1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Hero CTA Banner Section */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto bg-gradient-to-r from-emerald-600 to-emerald-800 text-slate-950 rounded-3xl p-8 md:p-12 text-center flex flex-col items-center gap-6 shadow-xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-emerald-400/10 via-transparent to-transparent pointer-events-none"></div>
          
          <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
            Ready to experience a cleaner space?
          </h2>
          <p className="text-slate-100 text-sm max-w-xl">
            Book professional, verified cleaners in Nairobi within 2 minutes. Transparent rates, simple schedule, pristine results.
          </p>
          
          <button
            onClick={() => onBookNow()}
            className="bg-white hover:bg-slate-50 text-emerald-800 font-extrabold px-8 py-4 rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer mt-2 text-sm"
          >
            <Calendar size={16} />
            Book Professional Cleaning Today
          </button>
        </div>
      </section>

    </div>
  );
}
