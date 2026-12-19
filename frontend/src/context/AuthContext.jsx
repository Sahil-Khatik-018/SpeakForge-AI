import { useCallback, useEffect, useState } from "react";
import { googleLogin } from "../services/auth.service.js";
import { getCurrentUser } from "../services/user.service.js";
import { endAdminSession } from "../services/admin.service.js";
import { AuthContext } from "./useAuth.js";

const isTokenExpired = (jwt) => {
  try {
    const parts = jwt.split(".");
    if (parts.length !== 3) return true;

    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const payload = JSON.parse(atob(padded));

    if (!payload.exp) return false;
    return payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const updateUser = useCallback((nextUser) => {
    setUser(nextUser);
    if (nextUser) {
      localStorage.setItem("speakforge_user", JSON.stringify(nextUser));
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);

    localStorage.removeItem("speakforge_token");
    localStorage.removeItem("speakforge_user");
    endAdminSession();
  }, []);

  useEffect(() => {
    const restore = async () => {
      const storedToken = localStorage.getItem("speakforge_token");
      const storedUser = localStorage.getItem("speakforge_user");
      if (!storedToken || !storedUser) return;
      if (isTokenExpired(storedToken)) {
        logout();
        return;
      }
      try {
        // The server copy is the true one: details may have changed on another device.
        const { user: fresh } = await getCurrentUser();
        localStorage.setItem("speakforge_user", JSON.stringify(fresh));
        setUser(fresh);
      } catch (err) {
        // 401 is already handled by the API client. Offline or server down: use the saved copy.
        if (err.response?.status === 401) return;
        try {
          setUser(JSON.parse(storedUser));
        } catch {
          logout();
        }
      }
    };
    restore().finally(() => setLoading(false));
  }, [logout]);

  useEffect(() => {
    const handleUnauthorized = () => logout();
    const handleConsentRequired = () => {
      setUser((prev) => {
        if (!prev) return prev;
        const updated = {
          ...prev,
          isAdultConfirmed: false,
          privacyAcceptedAt: null,
          needsConsent: true,
        };
        localStorage.setItem("speakforge_user", JSON.stringify(updated));
        return updated;
      });
    };

    // An admin reset the birth date: the fresh copy sends the user to that question again.
    const handleAdultRequired = () => getCurrentUser().then((res) => updateUser(res.user)).catch(() => {});

    window.addEventListener("speakforge:unauthorized", handleUnauthorized);
    window.addEventListener("speakforge:consent-required", handleConsentRequired);
    window.addEventListener("speakforge:adult-required", handleAdultRequired);
    return () => {
      window.removeEventListener("speakforge:unauthorized", handleUnauthorized);
      window.removeEventListener("speakforge:consent-required", handleConsentRequired);
      window.removeEventListener("speakforge:adult-required", handleAdultRequired);
    };
  }, [logout, updateUser]);

  /** Saves a successful sign-in response ({ token, user }). */
  const startSession = useCallback((data) => {
    localStorage.setItem("speakforge_token", data.token);
    localStorage.setItem("speakforge_user", JSON.stringify(data.user));
    setUser(data.user);
  }, []);

  const loginWithGoogle = async (idToken) => startSession(await googleLogin(idToken));

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        loginWithGoogle,
        startSession,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};