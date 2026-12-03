"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { Toaster } from "react-hot-toast";
import { subscribeToAuthState, logoutClient } from "@/lib/firebase/auth";
import { isFirebaseClientConfigured } from "@/lib/firebase/client";
import { getDocumentById } from "@/lib/firebase/firestore";
import { isAdminRole } from "@/lib/permissions/roles";

const AuthContext = createContext({
  user: null,
  userProfile: null,
  loading: true,
  isFirebaseReady: false,
  isAdmin: false,
  refreshProfile: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const isFirebaseReady = isFirebaseClientConfigured();

  const loadUserProfile = useCallback(async (firebaseUser) => {
    if (!firebaseUser) {
      setUserProfile(null);
      return null;
    }
    try {
      const profile = await getDocumentById("users", firebaseUser.uid);
      setUserProfile(profile);
      return profile;
    } catch {
      setUserProfile(null);
      return null;
    }
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToAuthState(async (firebaseUser) => {
      setUser(firebaseUser);
      await loadUserProfile(firebaseUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [loadUserProfile]);

  const refreshProfile = useCallback(async () => {
    if (user) {
      return loadUserProfile(user);
    }
    return null;
  }, [user, loadUserProfile]);

  const logout = useCallback(async () => {
    await logoutClient();
    setUser(null);
    setUserProfile(null);
  }, []);

  const isAdmin = isAdminRole(userProfile?.role);

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        loading,
        isFirebaseReady,
        isAdmin,
        refreshProfile,
        logout,
      }}
    >
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "var(--surface-card)",
            color: "var(--text-primary)",
            border: "1px solid var(--border-default)",
            borderRadius: "var(--radius-md)",
            boxShadow: "var(--shadow-md)",
            fontSize: "0.875rem",
          },
        }}
      />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
