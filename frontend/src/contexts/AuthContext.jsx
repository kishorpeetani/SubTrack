import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api, { setAuthToken } from "../api/axios.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(
    localStorage.getItem("subtrack_token") || ""
  );

  useEffect(() => {
    if (token) {
      setAuthToken(token);
      localStorage.setItem("subtrack_token", token);
      getMe().catch(() => {
        setToken("");
        setUser(null);
      });
    } else {
      localStorage.removeItem("subtrack_token");
      setAuthToken(null);
    }
  }, [token]);

  const getMe = async () => {
    const response = await api.get("/auth/me");
    setUser(response.data.data);
    return response;
  };

  const signIn = async (credentials) => {
    const response = await api.post("/auth/sign-in", credentials);
    setToken(response.data.data.token);
    setUser(response.data.data.user);
    return response;
  };

  const signUp = async (values) => {
    const response = await api.post("/auth/sign-up", values);
    setToken(response.data.data.token);
    setUser(response.data.data.user);
    return response;
  };

  const forgotPassword = async (email) => {
    return api.post("/auth/forgot-password", { email });
  };

  const resendOtp = async (email) => {
    return api.post("/auth/resend-otp", { email });
  };

  const verifyOtp = async ({ email, otp }) => {
    return api.post("/auth/verify-otp", { email, otp });
  };

  const resetPassword = async (values) => {
    return api.post("/auth/reset-password", values);
  };

  const updateProfile = async (values) => {
    const response = await api.put("/auth/profile", values);
    setUser(response.data.data);
    return response;
  };

  const changePassword = async (values) => {
    return api.put("/auth/change-password", values);
  };

  const signOut = () => {
    setToken("");
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token),
      signIn,
      signUp,
      signOut,
      forgotPassword,
      resendOtp,
      verifyOtp,
      resetPassword,
      updateProfile,
      changePassword,
    }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
