// frontend/src/context/AuthContext.jsx - UPDATED WITH BETTER DEBUGGING
import React, { createContext, useState, useContext, useEffect } from "react";
import axios from "axios";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem("token"));

  // Set up axios interceptor for auth
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    console.log("🔐 Initial token from storage:", storedToken);

    if (storedToken) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${storedToken}`;
      setToken(storedToken);
      verifyToken();
    } else {
      setLoading(false);
    }
  }, []);

  const verifyToken = async () => {
    try {
      console.log("🔄 Verifying token...");
      const response = await axios.get("http://localhost:8080/api/auth/me");
      console.log("✅ Token verified, user:", response.data.user);
      setUser(response.data.user);
    } catch (error) {
      console.error("❌ Token verification failed:", error);
      // Clear invalid token
      localStorage.removeItem("token");
      delete axios.defaults.headers.common["Authorization"];
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      console.log("🔐 Attempting login with:", email);

      // Clear any existing token first
      localStorage.removeItem("token");
      delete axios.defaults.headers.common["Authorization"];

      const response = await axios.post(
        "http://localhost:8080/api/auth/login",
        {
          email,
          password,
        }
      );

      console.log("✅ Login API response:", response.data);

      const { token: newToken, user: userData } = response.data;

      // Store token and update state
      localStorage.setItem("token", newToken);
      axios.defaults.headers.common["Authorization"] = `Bearer ${newToken}`;
      setToken(newToken);
      setUser(userData);

      console.log("✅ Login successful, user set:", userData);

      return { success: true };
    } catch (error) {
      console.error("❌ Login error details:", error);

      // Clear any partial state
      localStorage.removeItem("token");
      delete axios.defaults.headers.common["Authorization"];
      setToken(null);
      setUser(null);

      let message = "Login failed";

      if (error.response) {
        message =
          error.response.data.message ||
          `Server error: ${error.response.status}`;
        console.log("❌ Server response:", error.response.data);
      } else if (error.request) {
        message =
          "Cannot connect to server. Please check if backend is running on port 8080.";
        console.log("❌ No response received");
      } else {
        message = error.message;
      }

      return {
        success: false,
        message,
      };
    }
  };

  const register = async (name, email, password) => {
    try {
      console.log("📝 Attempting registration for:", email);

      // Clear any existing token first
      localStorage.removeItem("token");
      delete axios.defaults.headers.common["Authorization"];

      const response = await axios.post(
        "http://localhost:8080/api/auth/register",
        {
          name,
          email,
          password,
        }
      );

      console.log("✅ Registration API response:", response.data);

      const { token: newToken, user: userData } = response.data;

      // Store token and update state
      localStorage.setItem("token", newToken);
      axios.defaults.headers.common["Authorization"] = `Bearer ${newToken}`;
      setToken(newToken);
      setUser(userData);

      console.log("✅ Registration successful, user set:", userData);

      return { success: true };
    } catch (error) {
      console.error("❌ Registration error details:", error);

      // Clear any partial state
      localStorage.removeItem("token");
      delete axios.defaults.headers.common["Authorization"];
      setToken(null);
      setUser(null);

      let message = "Registration failed";

      if (error.response) {
        message =
          error.response.data.message ||
          `Server error: ${error.response.status}`;
      } else if (error.request) {
        message =
          "Cannot connect to server. Please check if backend is running on port 8080.";
      } else {
        message = error.message;
      }

      return {
        success: false,
        message,
      };
    }
  };

  const logout = () => {
    console.log("🚪 Logging out...");
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common["Authorization"];
  };

  const value = {
    user,
    login,
    register,
    logout,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
