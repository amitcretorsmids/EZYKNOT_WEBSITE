# Infrastructure Setup Guide — Firebase, Cloudflare R2 & MSG91

Ezyknot uses:
1. **Firebase (Firestore + Firebase Auth Sessions + Admin SDK)** for database & authorization.
2. **Cloudflare R2** for object storage (course thumbnails/banners, study PDFs, student resumes, certificate PDFs).
3. **MSG91** for Mobile OTP sending, verification, and resending.

---

## 1. Firebase Setup (Database & Sessions)

1. Create a Firebase project in the [Firebase Console](https://console.firebase.google.com/).
2. Register a Web App and copy `NEXT_PUBLIC_FIREBASE_*` keys into `.env.local`.
3. Enable **Email/Password** in **Build → Authentication → Sign-in method** (and **Custom Tokens** work out of the box with Firebase Admin SDK for MSG91 OTP logins).
4. Create **Cloud Firestore** in Production mode and deploy:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes
   ```
5. Generate a Service Account key (**Project Settings → Service accounts → Generate new private key**) and populate `FIREBASE_ADMIN_PROJECT_ID`, `FIREBASE_ADMIN_CLIENT_EMAIL`, and `FIREBASE_ADMIN_PRIVATE_KEY` in `.env.local`.

---

## 2. Cloudflare R2 Setup (Storage)

1. Open **Cloudflare Dashboard → R2 Object Storage → Create bucket** (e.g., `ezyknot-assets`).
2. Under **Manage R2 API Tokens**, create an API token with **Object Read & Write** permission for the bucket.
3. Add these server-side variables to `.env.local`:
   - `CLOUDFLARE_R2_ACCOUNT_ID`
   - `CLOUDFLARE_R2_ACCESS_KEY_ID`
   - `CLOUDFLARE_R2_SECRET_ACCESS_KEY`
   - `CLOUDFLARE_R2_BUCKET_NAME`
4. Attach a Custom Domain or R2.dev public domain for public assets (`public/*`) and set `CLOUDFLARE_R2_PUBLIC_URL` + `NEXT_PUBLIC_STORAGE_PUBLIC_URL`.
   - Student resumes (`students/<uid>/resumes/*`) remain private and are served via short-lived signed URLs from `/api/storage/signed-url`.

---

## 3. MSG91 Setup (OTP Authentication)

1. Create an account on [MSG91](https://msg91.com/) and complete DLT / sender ID & OTP template registration as required.
2. Obtain your **Authkey** and **OTP Template ID** from the MSG91 Dashboard.
3. Add to `.env.local` (SERVER-ONLY):
   - `MSG91_AUTH_KEY`
   - `MSG91_TEMPLATE_ID`
   - `MSG91_OTP_EXPIRY_MINUTES=5`
4. How OTP login works securely:
   - `/api/auth/otp/send` → calls MSG91 Send OTP API v5.
   - `/api/auth/otp/verify` → calls MSG91 Verify OTP API v5 (no OTPs stored in Firestore), creates/loads the Firebase user, and returns a Firebase Custom Token so the browser signs into Firebase Auth cleanly.

---

## 4. Provision First Super Admin

1. Create the initial user in Firebase Auth (or sign in via Email/OTP).
2. Set `SUPER_ADMIN_BOOTSTRAP_SECRET` in `.env.local`.
3. Send a `POST` request to `/api/auth/bootstrap-admin` with header `x-bootstrap-secret: <secret>` and body `{ "uid": "<firebase_uid>" }`.
4. Remove or rotate `SUPER_ADMIN_BOOTSTRAP_SECRET` once done.
