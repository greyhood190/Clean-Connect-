# Clean Connect 🟢

Clean Connect is a premium, production-ready, full-stack two-sided cleaning services marketplace based in Kenya. The platform connects clients needing home or office scrubbing with vetted, background-checked professional cleaners in Nairobi.

## 🚀 Key Architectural highlights

1. **Dual-Sided Dynamic Marketplace**:
   - **Client Portal**: Includes a 5-Step Scheduling Wizard, automated matching recommendations, active status timeline tracking (Pending ➔ Assigned ➔ En Route ➔ Cleaning ➔ Completed), and review submissions.
   - **Cleaner Portal**: Active assignment dashboard with timeline workflow controllers and granular earnings metrics (Daily, Weekly, Monthly & Grand Totals).
   - **Admin Panel**: User-centric CRM searches, pending cleaner vetting/background checks, booking auditors, and real-time SVG charts outlining platform revenues.
2. **Kenya-Focused Tech Integrations**:
   - Offers simulated **Safaricom M-Pesa STK prompts** (high-fidelity numeric PIN entry overlay) representing the Daraja API on checkout.
   - Neighborhood-targeted sorting algorithm returning cleaners sorted by **Highest Rating and Closeness** in KES.
3. **Full-Stack State Persistence**:
   - Orchestrated on an **Express + React (Vite)** full-stack server.
   - Automatic seeding on startup handles exactly **20 Clients, 10 Cleaners, 6 Services, 50 Bookings, 100 Reviews, and 50 Payments** inside `./db.json` when fresh.
4. **Firebase Ready**:
   - Production deployment manifests including `firestore.rules`, `storage.rules` and `firebase.json` are packaged ready for deployment.

---

## 🏗️ Technical Stack

- **Frontend**: React, TypeScript, Tailwind CSS, motion animations, Lucide Icons.
- **Backend**: Express.js server supplying REST endpoints.
- **Data Stores**: Synchronous JSON-based local persistence database mimicking Firestore schemas.
- **Production Asset Prep**: esbuild compiler setups bundling `server.ts` into a standalone `dist/server.cjs` file.

---

## 🛠️ Installation & Launch

1. **Install Base Packages**:
   Ensure dependencies are fetched:
   ```bash
   npm install
   ```

2. **Boot in Development Mode**:
   Launch the unified Express backend proxy linking Vite:
   ```bash
   npm run dev
   ```
   This boots on port **3000** (binds to `0.0.0.0` as required for containers).

3. **Verify App Compilation**:
   Test production compilation and server bundling:
   ```bash
   npm run build
   ```

4. **Production Standalone Launch**:
   Run the fully bundled CommonJS server:
   ```bash
   npm run start
   ```

---

## 🛡️ Security & Storage Rules

- **Firestore Rules (`firestore.rules`)**:
  - Enforces strict Role-Based Access Controls (RBAC).
  - Only assigned cleaners can manipulate booking status, and users only access their personal ledger records.
- **Storage Rules (`storage.rules`)**:
  - Encrypts and shields National ID / Certifications of Good Conduct uploads.
  - Allows public access exclusively to approved profile pictures of cleaners.

---

## 🟢 Demoplay Instructions (Scenario testing)

For rapid evaluations without manual logins, Clean Connect includes a floating **Demo Switcher** pill on the bottom right corner of the screen:
1. **As Client (e.g., Joy Wanjiku)**: Navigate the 5-Step Wizard, schedule a cleaning in Kilimani, and submit a simulated Safaricom PIN to complete STK prompt confirmation.
2. **As Cleaner (e.g., Faith Mutua)**: Double check the active queue, toggle yourself "Online," find the newly assigned job, and shift workflow status from "En Route" to "Cleaning" and click "Complete."
3. **As Admin**: Inspect live revenue gains, search user directories, and approve pending cleaner applications!

---
*Clean Connect is fully compliant with Google AI Studio and Firebase Studio developer standards.*
