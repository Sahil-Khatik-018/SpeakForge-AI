import { createContext, useContext, useEffect, useState } from "react";
import { googleLogin } from "../services/auth.service.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem("speakforge_token");
    const storedUser = localStorage.getItem("speakforge_user");

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }

    setLoading(false);
  }, []);

  const loginWithGoogle = async (idToken) => {
    const data = await googleLogin(idToken);

    setUser(data.user);
    setToken(data.token);

    localStorage.setItem("speakforge_token", data.token);
    localStorage.setItem("speakforge_user", JSON.stringify(data.user));

    return data;
  };

  const logout = () => {
    setUser(null);
    setToken(null);

    localStorage.removeItem("speakforge_token");
    localStorage.removeItem("speakforge_user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);