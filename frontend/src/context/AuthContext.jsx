import { useCallback, useEffect, useState } from "react";
import { googleLogin } from "../services/auth.service.js";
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

  const logout = useCallback(() => {
    setUser(null);

    localStorage.removeItem("speakforge_token");
    localStorage.removeItem("speakforge_user");
  }, []);

  useEffect(() => {
    const storedToken = localStorage.getItem("speakforge_token");
    const storedUser = localStorage.getItem("speakforge_user");

    if (storedToken && storedUser) {
      try {
        if (isTokenExpired(storedToken)) {
          logout();
        } else {
          setUser(JSON.parse(storedUser));
        }
      } catch {
        logout();
      }
    }

    setLoading(false);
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
        };
        localStorage.setItem("speakforge_user", JSON.stringify(updated));
        return updated;
      });
    };

    window.addEventListener("speakforge:unauthorized", handleUnauthorized);
    window.addEventListener("speakforge:consent-required", handleConsentRequired);
    return () => {
      window.removeEventListener("speakforge:unauthorized", handleUnauthorized);
      window.removeEventListener("speakforge:consent-required", handleConsentRequired);
    };
  }, [logout]);

  const loginWithGoogle = async (idToken) => {
    const data = await googleLogin(idToken);

    setUser(data.user);

    localStorage.setItem("speakforge_token", data.token);
    localStorage.setItem("speakforge_user", JSON.stringify(data.user));

    return data;
  };

  const updateUser = useCallback((nextUser) => {
    setUser(nextUser);
    if (nextUser) {
      localStorage.setItem("speakforge_user", JSON.stringify(nextUser));
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        loginWithGoogle,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};