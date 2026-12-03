import {
  signInWithCustomToken,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { getClientAuth } from "./client";

/**
 * Client-side Firebase Auth Session Helpers.
 * Mobile OTP delivery & verification is handled server-side via MSG91 (/api/auth/otp/*),
 * which returns a Firebase Custom Token so Cloud Firestore rules & sessions stay unified.
 */

export function subscribeToAuthState(callback) {
  const auth = getClientAuth();
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export async function getAuthBearerToken() {
  const auth = getClientAuth();
  if (!auth?.currentUser) return null;
  return auth.currentUser.getIdToken();
}

export async function signInWithServerCustomToken(customToken) {
  const auth = getClientAuth();
  if (!auth) {
    throw new Error("Firebase Authentication is not configured.");
  }
  return signInWithCustomToken(auth, customToken);
}

export async function loginWithEmail(email, password) {
  const auth = getClientAuth();
  if (!auth) {
    throw new Error("Firebase Authentication is not configured.");
  }
  return signInWithEmailAndPassword(auth, email, password);
}

export async function resetPassword(email) {
  const auth = getClientAuth();
  if (!auth) {
    throw new Error("Firebase Authentication is not configured.");
  }
  return sendPasswordResetEmail(auth, email);
}

export async function logoutClient() {
  const auth = getClientAuth();
  if (!auth) return;
  await signOut(auth);
}
