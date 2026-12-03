# Ezyknot — Complete Education Platform

Ezyknot is a full-stack, dynamic educational platform built with **Next.js (App Router, JavaScript only)**, **Tailwind CSS**, **Cloud Firestore & Firebase Admin SDK** (Database & RBAC), **Cloudflare R2** (Object Storage), and **MSG91** (Mobile OTP Authentication).

---

## Core Modules

1. **Dynamic Public Website** — Homepage, Courses, Categories, Internships, Rank Predictor, Certificate Verification, About Us, and Contact Us, all manageable from the Admin Panel.
2. **Student Authentication** — Firebase Phone OTP verification with reCAPTCHA, optional Email/Password login, and session persistence.
3. **Student Dashboard** — Profile & academic details, enrolled courses, internship application tracking, certificates, academic resources, and rank predictor history.
4. **Course & Category Management** — Full catalog discovery with search, filtering, sorting, and dynamic curriculum/module pages.
5. **Internship Module** — Dedicated listing, detail pages, pre-filled student application form with resume upload, and real-time status tracking.
6. **Academic Section** — Modular academic hub (Syllabus, PYQs, Results, Academic Calendar, Exam Info, Study Materials, Notices) modeled after the Apna BEU functional reference.
7. **Certificate Generation & Verification** — Server-side unique certificate numbering via Firestore transactions, QR code & PDF generation, and public verification at `/verify-certificate` and `/verify-certificate/[certificateNumber]`.
8. **Rank Predictor** — Configurable, historical-cutoff-based examination and college admission predictor modeled after CollegeYaari's UX.
9. **Role-Based Admin Panel** — Comprehensive `/admin` dashboard with Super Admin, Admin, Content Manager, and Internship Manager permissions.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, JavaScript only)
- **UI & Styling:** React 19, Tailwind CSS v4, Lucide React
- **Backend & Database:** Cloud Firestore, Firebase Auth (Custom Tokens + Email/Password), Firebase Admin SDK
- **Storage:** Cloudflare R2 (`@aws-sdk/client-s3`)
- **OTP Authentication:** MSG91 OTP API v5
- **Forms & Validation:** React Hook Form, Zod
- **Utilities:** React Hot Toast, QRCode, jsPDF, Recharts, date-fns, Tiptap Rich Text Editor

---

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure your Firebase credentials (see [FIREBASE_SETUP.md](./FIREBASE_SETUP.md)):
   ```bash
   cp .env.example .env.local
   ```
3. Run development server:
   ```bash
   npm run dev
   ```
4. Lint & build verification:
   ```bash
   npm run lint
   npm run build
   ```

---

## Folder Structure

```text
src/
  app/
    (public)/          # Public website routes
    (auth)/            # Login & registration routes
    student/           # Authenticated student dashboard
    admin/             # Role-protected admin panel
    api/               # Secure Next.js Route Handlers (Admin SDK)
  components/
    common/            # Reusable design system primitives
    layout/            # Header, Footer, Sidebars, Navigation
    website/           # Homepage & public sections
    courses/           # Course cards, filters, detail blocks
    internships/       # Internship cards, application forms
    certificates/      # Verification & certificate preview components
    student/           # Student dashboard widgets
    admin/             # Admin CRUD tables, forms, analytics
    forms/             # Shared form inputs & rich-text editor
  lib/
    firebase/          # Client & Admin SDKs, Auth, Firestore, Storage
    validations/       # Zod schemas
    utils/             # Formatting, className, helper utilities
    permissions/       # RBAC permission matrix
  hooks/               # Custom React hooks
  context/             # Auth & Toast/Theme providers
  services/            # Business-logic services (API & Firestore)
  config/              # Theme tokens & site configuration
  constants/           # Domain enums & limits
firebase/
  firestore.rules      # Firestore security rules
  firestore.indexes.json
  storage.rules        # Storage security rules
```

---

## Pending External Assets / Business Inputs

Before production launch, supply the following items from the Ezyknot team:
- Official Ezyknot logo SVG/PNG and final brand color palette (update `src/app/globals.css` & `src/config/theme.js`).
- Official Certificate PDF/image template and authorized signatory details.
- Initial Rank Predictor examination rules and historical college cutoff CSV/JSON datasets.
- Live Firebase project credentials & deployed Security Rules.
