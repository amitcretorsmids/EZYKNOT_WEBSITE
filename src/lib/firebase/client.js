import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

/**
 * Firebase Client SDK Initialization.
 * Reads ONLY NEXT_PUBLIC_* environment variables.
 * Gracefully checks configuration so builds succeed before .env.local is populated.
 */
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "",
};

export function isFirebaseClientConfigured() {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.authDomain &&
      firebaseConfig.projectId &&
      firebaseConfig.appId
  );
}

let cachedApp = null;

export function getFirebaseClientApp() {
  if (typeof window === "undefined") {
    return null;
  }
  if (!isFirebaseClientConfigured()) {
    return null;
  }
  if (cachedApp) {
    return cachedApp;
  }
  cachedApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  return cachedApp;
}

export function getClientAuth() {
  const app = getFirebaseClientApp();
  return app ? getAuth(app) : null;
}

export function getClientDb() {
  const app = getFirebaseClientApp();
  return app ? getFirestore(app) : null;
}

export function getClientStorage() {
  const app = getFirebaseClientApp();
  return app ? getStorage(app) : null;
}
