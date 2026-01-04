import React, { createContext, useState, useEffect, useContext } from "react";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [authData, setAuthData] = useState(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    const username = localStorage.getItem("username");
    const customerId = localStorage.getItem("customerId");
    return token ? { token, role, username, customerId: customerId ? Number(customerId) : null } : null;
  });


  useEffect(() => {
    if (authData) {
      localStorage.setItem("token", authData.token);
      localStorage.setItem("role", authData.role);
      localStorage.setItem("username", authData.username);
      if (authData.customerId) localStorage.setItem("customerId", authData.customerId);
    } else {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      localStorage.removeItem("username");
      localStorage.removeItem("customerId");
    }
  }, [authData]);

  const logout = () => setAuthData(null);

  return (
    <AuthContext.Provider value={{ authData, setAuthData, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
