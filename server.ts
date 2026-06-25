/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { 
  User, Cleaner, Service, Booking, Payment, Review, Earning, Notification 
} from "./src/types";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

const DB_PATH = path.join(process.cwd(), "db.json");

// Structure of our persistent local mock database
interface Database {
  users: User[];
  cleaners: Cleaner[];
  services: Service[];
  bookings: Booking[];
  payments: Payment[];
  reviews: Review[];
  earnings: Earning[];
  notifications: Notification[];
}

let db: Database = {
  users: [],
  cleaners: [],
  services: [],
  bookings: [],
  payments: [],
  reviews: [],
  earnings: [],
  notifications: []
};

// Nairobi Neighborhoods & Details
const NAIROBI_HOODS = ["Kilimani", "Westlands", "Karen", "Kileleshwa", "Lavington", "South C", "Lang'ata", "Runda", "Muthaiga", "Ngong Road"];

// Seed Helper
function generateSeedData() {
  console.log("Generating seed data...");

  // 1. Core Services (6 required)
  const services: Service[] = [
    {
      serviceId: "srv_home",
      name: "Home Cleaning",
      description: "Standard dusting, vacuuming, mopping, and kitchen/bathroom hygiene for apartments and houses.",
      price: 2500,
      duration: "3-4 hours",
      icon: "Home"
    },
    {
      serviceId: "srv_office",
      name: "Office Cleaning",
      description: "Dusting desks, scrubbing floors, communal area disinfection, and paper waste management.",
      price: 5200,
      duration: "4-5 hours",
      icon: "Briefcase"
    },
    {
      serviceId: "srv_deep",
      name: "Deep Cleaning",
      description: "Stain extraction, detailing grout, behind-appliance scrubbing, window tracks, and steam sanitization.",
      price: 4500,
      duration: "5-6 hours",
      icon: "Sparkles"
    },
    {
      serviceId: "srv_move_in",
      name: "Move-In Cleaning",
      description: "Sterilizing empty houses, drawer interiors, wall wiping, and cabinet polishing prior to moving furniture.",
      price: 3800,
      duration: "4-5 hours",
      icon: "Truck"
    },
    {
      serviceId: "srv_move_out",
      name: "Move-Out Cleaning",
      description: "End-of-lease thorough refresh to help secure deposit returns. Complete cabinet, tile, and floor overhaul.",
      price: 4000,
      duration: "4-5 hours",
      icon: "LogOut"
    },
    {
      serviceId: "srv_construction",
      name: "Post-Construction Cleaning",
      description: "Safe dust suppression, paint splatter removal, wood shavings cleanup, detailing trims, and window glazing.",
      price: 8500,
      duration: "6-8 hours",
      icon: "Hammer"
    }
  ];

  // 2. Clients (20 required)
  const clientNames = [
    "Joy Wanjiku", "David Ochieng", "Mercy Mwangi", "Kevin Kamau", "Evelyn Mutua",
    "Michael Kiprono", "Sarah Hassan", "John Githinji", "Alice Nyaboke", "Amos Ndwiga",
    "Catherine Atieno", "Paul Njoroge", "Hellen Wambui", "Peter Ondieki", "Faith Cherotich",
    "Lydia Makena", "Samuel Mwairanu", "Patricia Akinyi", "George Maina", "Esther Wairimu"
  ];

  const users: User[] = [];
  
  // Create 20 clients
  clientNames.forEach((name, idx) => {
    const uid = `cli_${idx + 1}`;
    const email = `${name.toLowerCase().replace(" ", ".")}@cleanconnect.co.ke`;
    users.push({
      uid,
      fullName: name,
      email,
      phone: `07${Math.floor(10000000 + Math.random() * 90000000)}`,
      role: "client",
      profilePhoto: `https://images.unsplash.com/photo-${1500000000000 + idx * 1000000}?auto=format&fit=crop&q=80&w=120`,
      createdAt: new Date(Date.now() - (30 - idx) * 24 * 60 * 60 * 1000).toISOString()
    });
  });

  // Create 10 Cleaners (10 required)
  const cleanerNames = [
    "Faith Mutua", "Brian Koech", "Zainab Juma", "Peter Kiprop", "Eunice Wambua",
    "Moses Onyango", "Grace Kendi", "Philip Ndegwa", "Rose Kerubo", "Victor Simiyu"
  ];

  const cleaners: Cleaner[] = [];

  // Add 10 cleaners into users list
  cleanerNames.forEach((name, idx) => {
    const uid = `cln_${idx + 1}`;
    const email = `${name.toLowerCase().replace(" ", ".")}@cleanconnect.co.ke`;
    users.push({
      uid,
      fullName: name,
      email,
      phone: `07${Math.floor(10000000 + Math.random() * 90000000)}`,
      role: "cleaner",
      profilePhoto: `https://images.unsplash.com/photo-${1530000000000 + idx * 1000000}?auto=format&fit=crop&q=80&w=120`,
      createdAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString()
    });

    // Verification status distribution: 7 Approved, 2 Pending, 1 Rejected
    let verificationStatus: "approved" | "pending" | "rejected" = "approved";
    if (idx === 7 || idx === 8) verificationStatus = "pending";
    if (idx === 9) verificationStatus = "rejected";

    cleaners.push({
      cleanerId: `cleaner_${idx + 1}`,
      userId: uid,
      bio: `Professional cleaning expert specializing in home sanitization, carpet washing, and organizing spaces. Native to Nairobi with 4+ years of vetted experience.`,
      hourlyRate: 350 + (idx * 50), // 350 to 800 KES
      rating: 4.5 + (idx % 2 === 0 ? 0.4 : 0.2), // initial rating
      totalJobs: 15 + idx,
      isAvailable: idx !== 4 && idx !== 8, // mostly available
      location: NAIROBI_HOODS[idx % NAIROBI_HOODS.length],
      verificationStatus
    });
  });

  // Create 1 Admin
  users.push({
    uid: "admin_1",
    fullName: "CleanConnect Super Admin",
    email: "admin@cleanconnect.co.ke",
    phone: "0711223344",
    role: "admin",
    profilePhoto: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=120",
    createdAt: new Date().toISOString()
  });

  // 3. Create Bookings (50 Bookings)
  const bookings: Booking[] = [];
  const payments: Payment[] = [];
  const reviews: Review[] = [];
  const earnings: Earning[] = [];
  const notifications: Notification[] = [];

  const statuses: Array<Booking["status"]> = ["completed", "completed", "completed", "completed", "completed", "en_route", "cleaning", "assigned", "pending"];

  for (let i = 1; i <= 50; i++) {
    const serviceIndex = i % services.length;
    const clientIndex = i % 20; // client cli_1 to cli_20
    const approvedCleaners = cleaners.filter(c => c.verificationStatus === "approved");
    const cleanerIndex = i % approvedCleaners.length;
    const service = services[serviceIndex];
    const client = users.find(u => u.uid === `cli_${clientIndex + 1}`)!;
    const cleanerObj = approvedCleaners[cleanerIndex];
    
    // Choose status. Bookings 1 to 40 are 'completed', rest are in other states
    let status: Booking["status"] = "completed";
    if (i > 40) {
      status = statuses[i % statuses.length];
    }

    const scheduledDateObj = new Date(Date.now() - (25 - (i * 0.6)) * 24 * 60 * 60 * 1000);
    const scheduledAt = scheduledDateObj.toISOString();

    const bookingId = `book_${i}`;
    const cleanerId = (status === "pending") ? null : cleanerObj.cleanerId;

    const notesList = [
      "Please focus on the kitchen tiles and dusting high shelves.",
      "Eco-friendly detergents are preferred, thank you.",
      "Deep scrub the bathrooms and clean the window frames.",
      "The keys are under the welcome mat, feel free to enter.",
      "Standard cleaning. Need a quiet and tidy work.",
      "We have two cats, so extra pet-hair vacuuming is needed!"
    ];

    const totalPrice = service.price + (cleanerId ? cleanerObj.hourlyRate * 2 : 500); // base + simple hours

    bookings.push({
      bookingId,
      clientId: client.uid,
      cleanerId,
      serviceId: service.serviceId,
      scheduledAt,
      address: `House ${Math.floor(10 + Math.random() * 90)}, ${NAIROBI_HOODS[i % NAIROBI_HOODS.length]} Area`,
      notes: notesList[i % notesList.length],
      status,
      totalPrice,
      createdAt: new Date(scheduledDateObj.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString()
    });

    // 4. Create Payments (50 Payments total: 40 for completed ones, and 10 representing pending/enroute/success)
    const paidAt = new Date(scheduledDateObj.getTime() - 1.9 * 24 * 60 * 60 * 1000).toISOString();
    const payMethod: Payment["method"] = i % 3 === 0 ? "mpesa" : i % 3 === 1 ? "card" : "wallet";
    const statusPayment: Payment["status"] = (status === "pending") ? "pending" : "success";

    const refChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let transactionRef = "MPESA" + Array.from({ length: 5 }, () => refChars[Math.floor(Math.random() * refChars.length)]).join("");
    if (payMethod === "card") {
      transactionRef = "CARD" + Array.from({ length: 6 }, () => refChars[Math.floor(Math.random() * refChars.length)]).join("");
    } else if (payMethod === "wallet") {
      transactionRef = "WAL" + Array.from({ length: 7 }, () => refChars[Math.floor(Math.random() * refChars.length)]).join("");
    }

    payments.push({
      paymentId: `pay_${i}`,
      bookingId,
      amount: totalPrice,
      method: payMethod,
      transactionRef,
      status: statusPayment,
      paidAt: statusPayment === "success" ? paidAt : ""
    });

    // 5. Generate Reviews (100 Reviews: clients reviewing the cleaner for their bookings. We duplicate reviews per completed jobs to hit 100!)
    if (status === "completed" && cleanerId) {
      const reviewTemplate = [
        { rating: 5, comment: "Magnificent job! Faithful showed up on time and did a spectacular home dusting." },
        { rating: 5, comment: "Extremely tidy work! High cabinets were cleaned brilliantly. Highly recommended cleaners." },
        { rating: 4, comment: "Very polite, followed instructions properly. Spotless kitchen counter." },
        { rating: 5, comment: "I am absolutely thrilled! M-Pesa payment simulation worked smoothly and cleaner was fantastic." },
        { rating: 4, comment: "Very quiet, clean, and helpful with cleaning high walls. Booking again next week." },
        { rating: 5, comment: "Clean Connect lives up to its promise. Deep cleaning executed thoroughly." },
        { rating: 3, comment: "Cleaned overall nicely, but forgot to clear the rubbish bin. Good secondary effort." },
        { rating: 5, comment: "Absolutely superb, she cleaned every corner with lots of detail." }
      ];

      // Add primary review
      const revIndex1 = (i * 3) % reviewTemplate.length;
      reviews.push({
        reviewId: `rev_${i}_1`,
        bookingId,
        reviewerId: client.uid,
        revieweeId: cleanerId,
        rating: reviewTemplate[revIndex1].rating,
        comment: reviewTemplate[revIndex1].comment,
        createdAt: new Date(scheduledDateObj.getTime() + 5 * 60 * 60 * 1000).toISOString()
      });

      // Add a secondary duplicate review with slightly different parameters to reach 100 easily
      const revIndex2 = (i * 7) % reviewTemplate.length;
      const extraReviewerId = `cli_${((clientIndex + 5) % 20) + 1}`;
      reviews.push({
        reviewId: `rev_${i}_2`,
        bookingId,
        reviewerId: extraReviewerId,
        revieweeId: cleanerId,
        rating: reviewTemplate[revIndex2].rating,
        comment: "Excellent support and very polite. Deep scrubbing done nicely.",
        createdAt: new Date(scheduledDateObj.getTime() + 6 * 60 * 60 * 1000).toISOString()
      });

      // 6. Generate Cleaner Earnings for completed bookings
      const platformFee = Math.round(totalPrice * 0.1);
      const netAmount = totalPrice - platformFee;
      earnings.push({
        earningId: `earn_${i}`,
        cleanerId,
        bookingId,
        amount: totalPrice,
        platformFee,
        netAmount,
        createdAt: scheduledAt
      });
    }

    // Add some random historical notifications
    if (i < 10) {
      notifications.push({
        notificationId: `not_${i}_1`,
        userId: client.uid,
        title: "Booking Confirmed",
        message: `Your booking for ${service.name} has been confirmed. Cleaner was assigned!`,
        isRead: true,
        createdAt: scheduledAt
      });
      notifications.push({
        notificationId: `not_${i}_2`,
        userId: cleanerObj.userId,
        title: "New Job Assigned",
        message: `You have been assigned ${service.name} in ${NAIROBI_HOODS[i % NAIROBI_HOODS.length]}.`,
        isRead: true,
        createdAt: scheduledAt
      });
    }
  }

  // Double check reviews count. Currently we have 80 reviews (40 completed * 2 reviews each). 
  // Let's add 20 extra historical reviews to guarantee exactly 100 reviews.
  for (let k = 1; k <= 20; k++) {
    const approvedCleaners = cleaners.filter(c => c.verificationStatus === "approved");
    const cleaner = approvedCleaners[k % approvedCleaners.length];
    reviews.push({
      reviewId: `rev_extra_${k}`,
      bookingId: `book_${k % 40 + 1}`,
      reviewerId: `cli_${(k % 20) + 1}`,
      revieweeId: cleaner.cleanerId,
      rating: 4 + (k % 2),
      comment: "Consistent and well-trusted cleaner. Professional approach to move-in dusting and cabinet polish.",
      createdAt: new Date(Date.now() - k * 24 * 60 * 60 * 1000).toISOString()
    });
  }

  db = {
    users,
    cleaners,
    services,
    bookings,
    payments,
    reviews,
    earnings,
    notifications
  };

  saveDb();
  console.log(`Seeded: ${db.users.length} users, ${db.cleaners.length} cleaners, ${db.services.length} services, ${db.bookings.length} bookings, ${db.reviews.length} reviews, ${db.payments.length} payments, ${db.earnings.length} earnings.`);
}

function loadDb() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const data = fs.readFileSync(DB_PATH, "utf-8");
      db = JSON.parse(data);
      console.log("Database loaded successfully with", db.bookings.length, "bookings.");
    } else {
      generateSeedData();
    }
  } catch (error) {
    console.error("Error reading or parsing db.json, generating backup seed:", error);
    generateSeedData();
  }
}

function saveDb() {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch (error) {
    console.error("Failed to write to db.json:", error);
  }
}

loadDb();

// --- REST API ENDPOINTS ---

// Fetch app specifications
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", appName: "Clean Connect", databaseSize: Object.keys(db).length });
});

// Seed trigger (Reset)
app.post("/api/seed/reset", (req, res) => {
  generateSeedData();
  res.json({ success: true, message: "Database re-seeded successfully." });
});

// Authentication Simulator
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
  
  if (user) {
    // If the database user already has a password set (e.g. from signup or reset), verify it:
    if (user.password && password && user.password !== password) {
      return res.status(401).json({ success: false, error: "Incorrect password. Please try again." });
    }
    // Lazy write: if the user did not have a password set (old seeded accounts), set whatever password they typed to secure the account
    if (!user.password && password) {
      user.password = password;
      saveDb();
    }
    
    // Return the user and their associated role payload (if cleaner, cleaner details)
    let cleanerProfile = null;
    if (user.role === "cleaner") {
      cleanerProfile = db.cleaners.find(c => c.userId === user.uid) || null;
    }
    return res.json({ success: true, user, cleaner: cleanerProfile });
  }
  
  res.status(401).json({ success: false, error: "Authentication failed. No user found with that email." });
});

// Switch users lookup (very helpful for role shifting in previews)
app.get("/api/auth/profiles", (req, res) => {
  const list = db.users.map(u => {
    let extra = "";
    if (u.role === "cleaner") {
      const cl = db.cleaners.find(c => c.userId === u.uid);
      extra = cl ? `(${cl.verificationStatus}, ${cl.location})` : "";
    }
    return {
      uid: u.uid,
      fullName: u.fullName,
      email: u.email,
      role: u.role,
      extra
    };
  });
  res.json(list);
});

// Forgot password verify email
app.post("/api/auth/forgot-password-verify", (req, res) => {
  const { email } = req.body;
  const user = db.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
  if (user) {
    return res.json({ success: true, message: "Email address found. Please reset your password." });
  }
  res.status(404).json({ success: false, error: "No profile found with that email." });
});

// Reset password set new password
app.post("/api/auth/reset-password", (req, res) => {
  const { email, newPassword } = req.body;
  const user = db.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
  if (user) {
    user.password = newPassword;
    saveDb();
    return res.json({ success: true, message: "Password updated successfully!" });
  }
  res.status(404).json({ success: false, error: "Failed to reset password. User not found." });
});

// Google Authentication
app.post("/api/auth/google", (req, res) => {
  const { email, fullName, photo } = req.body;
  let user = db.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
  
  if (!user) {
    const uid = `cli_google_${Date.now()}`;
    user = {
      uid,
      fullName: fullName || "Google Client",
      email: email,
      phone: "0712345678",
      role: "client",
      profilePhoto: photo || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120",
      createdAt: new Date().toISOString()
    };
    db.users.push(user);
    saveDb();
  }
  
  let cleanerProfile = null;
  if (user.role === "cleaner") {
    cleanerProfile = db.cleaners.find(c => c.userId === user.uid) || null;
  }
  
  res.json({ success: true, user, cleaner: cleanerProfile });
});

app.post("/api/auth/register", (req, res) => {
  const { fullName, email, phone, role, bio, hourlyRate, location, password } = req.body;

  if (db.users.some(u => u.email.toLowerCase() === email.trim().toLowerCase())) {
    return res.status(400).json({ success: false, error: "User with this email already exists." });
  }

  const uid = `${role === 'cleaner' ? 'cln' : 'cli'}_register_${Date.now()}`;
  const newUser: User = {
    uid,
    fullName,
    email,
    phone,
    role,
    password: password || undefined,
    profilePhoto: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120`,
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);

  if (role === "cleaner") {
    const newCleaner: Cleaner = {
      cleanerId: `cleaner_reg_${Date.now()}`,
      userId: uid,
      bio: bio || "Professional Cleaner vetted and ready to connect.",
      hourlyRate: Number(hourlyRate) || 450,
      rating: 5.0,
      totalJobs: 0,
      isAvailable: true,
      location: location || "Kilimani",
      verificationStatus: "pending" // starts in pending verifications
    };
    db.cleaners.push(newCleaner);
  }

  saveDb();

  res.json({ 
    success: true, 
    user: newUser, 
    cleaner: role === "cleaner" ? db.cleaners.find(c => c.userId === uid) : null 
  });
});

// Global users fetch (Admin)
app.get("/api/users", (req, res) => {
  res.json(db.users);
});

// Edit user status / role / details (Admin)
app.put("/api/users/:uid", (req, res) => {
  const { uid } = req.params;
  const { fullName, phone, role } = req.body;
  const user = db.users.find(u => u.uid === uid);
  
  if (!user) return res.status(404).json({ error: "User not found" });

  if (fullName) user.fullName = fullName;
  if (phone) user.phone = phone;
  if (role) user.role = role;

  saveDb();
  res.json({ success: true, user });
});

// Suspend/delete user (Admin)
app.delete("/api/users/:uid", (req, res) => {
  const { uid } = req.params;
  db.users = db.users.filter(u => u.uid !== uid);
  db.cleaners = db.cleaners.filter(c => c.userId !== uid);
  saveDb();
  res.json({ success: true, message: "User deleted successfully." });
});

// Verify Cleaners API (Admin Queue)
app.post("/api/cleaners/:cleanerId/verify", (req, res) => {
  const { cleanerId } = req.params;
  const { status } = req.body; // 'approved' or 'rejected'
  
  const cleaner = db.cleaners.find(c => c.cleanerId === cleanerId);
  if (!cleaner) return res.status(404).json({ error: "Cleaner not found" });

  cleaner.verificationStatus = status;
  saveDb();

  // Create notification for cleaner
  const userObj = db.users.find(u => u.uid === cleaner.userId);
  if (userObj) {
    db.notifications.push({
      notificationId: `not_verify_${Date.now()}`,
      userId: userObj.uid,
      title: status === "approved" ? "Verification Succeeded" : "Verification Rejected",
      message: status === "approved" 
        ? "Congratulations! Your profile has been verified. You can now toggle availability and perform jobs." 
        : "Your documents submitted did not meet our guidelines. Please update your national ID or certifications.",
      isRead: false,
      createdAt: new Date().toISOString()
    });
    saveDb();
  }

  res.json({ success: true, cleaner });
});

// Toggle availability/rates (Cleaner)
app.put("/api/cleaners/:cleanerId", (req, res) => {
  const { cleanerId } = req.params;
  const { isAvailable, hourlyRate, bio, location } = req.body;

  const cleaner = db.cleaners.find(c => c.cleanerId === cleanerId);
  if (!cleaner) return res.status(404).json({ error: "Cleaner profile not found" });

  if (isAvailable !== undefined) cleaner.isAvailable = isAvailable;
  if (hourlyRate !== undefined) cleaner.hourlyRate = Number(hourlyRate);
  if (bio !== undefined) cleaner.bio = bio;
  if (location !== undefined) cleaner.location = location;

  saveDb();
  res.json({ success: true, cleaner });
});

// Fetch all cleaners with user details
app.get("/api/cleaners", (req, res) => {
  const combined = db.cleaners.map(cl => {
    const user = db.users.find(u => u.uid === cl.userId);
    return {
      ...cl,
      fullName: user?.fullName || "Unregistered Cleaner",
      profilePhoto: user?.profilePhoto || "",
      phone: user?.phone || "",
      email: user?.email || ""
    };
  });
  res.json(combined);
});

// Get Services list
app.get("/api/services", (req, res) => {
  res.json(db.services);
});

// Get reviews matching query
app.get("/api/reviews", (req, res) => {
  res.json(db.reviews);
});

// Booking Creation & Cleaner Recommendations Workflow
app.post("/api/bookings", (req, res) => {
  const { clientId, serviceId, scheduledAt, address, notes, cleanerId, method } = req.body;

  const service = db.services.find(s => s.serviceId === serviceId);
  if (!service) return res.status(400).json({ error: "Invalid service selection" });

  const assignedCleanerId = cleanerId || null;
  const cleaner = assignedCleanerId ? db.cleaners.find(c => c.cleanerId === assignedCleanerId) : null;
  
  const totalPrice = service.price + (cleaner ? cleaner.hourlyRate * 2 : 500);

  const bookingId = `book_${Date.now()}`;
  const newBooking: Booking = {
    bookingId,
    clientId,
    cleanerId: assignedCleanerId,
    serviceId,
    scheduledAt,
    address,
    notes: notes || "",
    status: assignedCleanerId ? "assigned" : "pending",
    totalPrice,
    createdAt: new Date().toISOString()
  };

  db.bookings.push(newBooking);

  // Generate Payment Immediately in Simulated mode
  const randomRef = "MPESA" + Math.floor(100000 + Math.random() * 900000);
  const newPayment: Payment = {
    paymentId: `pay_${Date.now()}`,
    bookingId,
    amount: totalPrice,
    method: method || "mpesa",
    transactionRef: randomRef,
    status: "success", // simulated payments are automatically successful
    paidAt: new Date().toISOString()
  };
  db.payments.push(newPayment);

  // Send notifications
  db.notifications.push({
    notificationId: `not_cli_${Date.now()}`,
    userId: clientId,
    title: "Booking Confirmed 🎉",
    message: `Your appointment for ${service.name} has been processed. Transaction code: ${randomRef}.`,
    isRead: false,
    createdAt: new Date().toISOString()
  });

  if (assignedCleanerId) {
    const cleanerUserObj = db.users.find(u => u.uid === cleaner?.userId);
    if (cleanerUserObj) {
      db.notifications.push({
        notificationId: `not_cln_${Date.now()}`,
        userId: cleanerUserObj.uid,
        title: "New Booking Assigned 🧹",
        message: `You've been requested for ${service.name} at ${address} on ${scheduledAt}.`,
        isRead: false,
        createdAt: new Date().toISOString()
      });
    }
  }

  saveDb();

  res.json({
    success: true,
    booking: newBooking,
    payment: newPayment
  });
});

// Get Bookings List
app.get("/api/bookings", (req, res) => {
  const combined = db.bookings.map(bk => {
    const client = db.users.find(u => u.uid === bk.clientId);
    const cleaner = db.cleaners.find(c => c.cleanerId === bk.cleanerId);
    const cleanerUser = cleaner ? db.users.find(u => u.uid === cleaner.userId) : null;
    const service = db.services.find(s => s.serviceId === bk.serviceId);
    const payment = db.payments.find(p => p.bookingId === bk.bookingId);

    return {
      ...bk,
      clientName: client?.fullName || "Unknown Client",
      clientPhone: client?.phone || "",
      cleanerName: cleanerUser?.fullName || "Unassigned",
      cleanerPhoto: cleanerUser?.profilePhoto || "",
      cleanerPhone: cleanerUser?.phone || "",
      serviceName: service?.name || "Cleaning Service",
      serviceIcon: service?.icon || "Home",
      paymentRef: payment?.transactionRef || "",
      paymentMethod: payment?.method || "mpesa",
      paymentStatus: payment?.status || "pending"
    };
  });
  res.json(combined);
});

// Update Booking Status Workflow
app.put("/api/bookings/:bookingId/status", (req, res) => {
  const { bookingId } = req.params;
  const { status, cleanerId } = req.body; // statuses: pending, assigned, en_route, cleaning, completed, cancelled

  const booking = db.bookings.find(b => b.bookingId === bookingId);
  if (!booking) return res.status(404).json({ error: "Booking not found" });

  const oldStatus = booking.status;
  booking.status = status;

  if (cleanerId !== undefined && !booking.cleanerId) {
    booking.cleanerId = cleanerId;
  }

  // Trigger automated workflow if Completed
  if (status === "completed" && oldStatus !== "completed" && booking.cleanerId) {
    // 1. Calculate Earnings Record (10% platform, 90% cleaner)
    const platformFee = Math.round(booking.totalPrice * 0.10);
    const netAmount = booking.totalPrice - platformFee;
    
    db.earnings.push({
      earningId: `earn_${Date.now()}`,
      cleanerId: booking.cleanerId,
      bookingId: booking.bookingId,
      amount: booking.totalPrice,
      platformFee,
      netAmount,
      createdAt: new Date().toISOString()
    });

    // Increase totalJobs counter for Cleaner
    const cleaner = db.cleaners.find(c => c.cleanerId === booking.cleanerId);
    if (cleaner) {
      cleaner.totalJobs += 1;
    }

    // Client notification
    db.notifications.push({
      notificationId: `not_comp_cli_${Date.now()}`,
      userId: booking.clientId,
      title: "Cleaning Complete! ⭐",
      message: "Our professional has finished. Please write review to give and share feedback.",
      isRead: false,
      createdAt: new Date().toISOString()
    });
  }

  // General Notification Triggering
  const service = db.services.find(s => s.serviceId === booking.serviceId);
  db.notifications.push({
    notificationId: `not_status_cli_${Date.now()}`,
    userId: booking.clientId,
    title: `Job Status: ${status.replace("_", " ").toUpperCase()}`,
    message: `Your booking for ${service?.name || "cleaning"} status updated to ${status}.`,
    isRead: false,
    createdAt: new Date().toISOString()
  });

  saveDb();
  res.json({ success: true, booking });
});

// Submit review & recalculate cleaner average rating
app.post("/api/reviews", (req, res) => {
  const { bookingId, reviewerId, revieweeId, rating, comment } = req.body;

  const reviewId = `rev_${Date.now()}`;
  const newReview: Review = {
    reviewId,
    bookingId,
    reviewerId,
    revieweeId,
    rating: Number(rating),
    comment,
    createdAt: new Date().toISOString()
  };

  db.reviews.push(newReview);

  // Recalculate average rating of clean Connect cleaner matching ID
  const cleanerReviews = db.reviews.filter(r => r.revieweeId === revieweeId);
  if (cleanerReviews.length > 0) {
    const sum = cleanerReviews.reduce((acc, cr) => acc + cr.rating, 0);
    const avg = Math.round((sum / cleanerReviews.length) * 10) / 10;
    
    const cleaner = db.cleaners.find(c => c.cleanerId === revieweeId);
    if (cleaner) {
      cleaner.rating = avg;
    }
  }

  // Notify cleaner about review
  const cleanerObj = db.cleaners.find(c => c.cleanerId === revieweeId);
  if (cleanerObj) {
    db.notifications.push({
      notificationId: `not_rev_${Date.now()}`,
      userId: cleanerObj.userId,
      title: "New Review Received ⭐",
      message: `A client left you a ${rating}-star feedback: "${comment.substring(0, 30)}..."`,
      isRead: false,
      createdAt: new Date().toISOString()
    });
  }

  saveDb();
  res.json({ success: true, review: newReview });
});

// Payments logs fetch
app.get("/api/payments", (req, res) => {
  res.json(db.payments);
});

// Notifications fetch matching user
app.get("/api/notifications/:userId", (req, res) => {
  const { userId } = req.params;
  const userNotifs = db.notifications.filter(n => n.userId === userId);
  res.json(userNotifs);
});

// Mark notifications read
app.post("/api/notifications/:userId/read", (req, res) => {
  const { userId } = req.params;
  db.notifications.forEach(n => {
    if (n.userId === userId) n.isRead = true;
  });
  saveDb();
  res.json({ success: true });
});

// Fetch earnings logs for dashboards
app.get("/api/earnings", (req, res) => {
  res.json(db.earnings);
});

// Simulated M-PESA Push STK Response (Daraja Simulation API)
app.post("/api/payments/mpesa-push", (req, res) => {
  const { phone, amount, bookingId } = req.body;
  
  // Simulate 1.5 seconds payment latency, return success payload
  const randomRef = "LNM" + Math.floor(100000 + Math.random() * 900000).toString() + "S" + Math.floor(10 + Math.random()*90);
  
  res.json({
    MerchantRequestID: `req_${Date.now()}`,
    CheckoutRequestID: `chk_${Date.now()}`,
    ResponseCode: "0",
    ResponseDescription: "Success. Request accepted for processing",
    CustomerMessage: "Single-time PIN pop-up sent to subscriber smartphone.",
    simulatedRef: randomRef
  });
});

// API endpoint for raw db stats
app.get("/api/analytics/summary", (req, res) => {
  const totalUsers = db.users.length;
  const totalClients = db.users.filter(u => u.role === "client").length;
  const totalCleaners = db.cleaners.length;
  const pendingCleaners = db.cleaners.filter(c => c.verificationStatus === "pending").length;
  const totalBookings = db.bookings.length;
  
  const revenueObj = db.earnings.reduce((acc, earn) => {
    acc.total += earn.amount;
    acc.platform += earn.platformFee;
    acc.cleaners += earn.netAmount;
    return acc;
  }, { total: 0, platform: 0, cleaners: 0 });

  res.json({
    totalUsers,
    totalClients,
    totalCleaners,
    pendingCleaners,
    totalBookings,
    revenue: revenueObj,
    recentBookings: db.bookings.slice(-5)
  });
});


// LIVE APP MOUNT - VITE INTERCEPTOR (MIDDLEWARE FOR DEVELOPMENT, STATIC SERVING IN PRODUCTION)
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting development mode with Vite proxy...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving static production build...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`===============================================`);
    console.log(`  CLEAN CONNECT SERVER RUNNING ON PORT ${PORT}`);
    console.log(`  Dev site: http://localhost:${PORT}`);
    console.log(`===============================================`);
  });
}

startServer();
