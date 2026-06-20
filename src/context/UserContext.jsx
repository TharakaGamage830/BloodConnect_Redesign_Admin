import React, { createContext, useState, useEffect, useContext } from "react";
import { toast } from "react-toastify";

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // On mount, check localStorage for stored user data
    const storedId = localStorage.getItem("userId");
    const storedRole = localStorage.getItem("userRole");
    const storedEmail = localStorage.getItem("userEmail");
    const storedToken = localStorage.getItem("token");
    const storedName = localStorage.getItem("userName");
    const storedDistrict = localStorage.getItem("userDistrict");
    const storedBloodGroup = localStorage.getItem("userBloodGroup");

    // Check if values are valid (not null, not "undefined" string, not empty)
    if (storedRole && 
        storedToken && 
        storedId && 
        storedId !== "undefined" && 
        storedId !== "null" &&
        storedRole !== "undefined" &&
        storedToken !== "undefined") {
      const storedUser = {
        userId: storedId,
        role: storedRole,
        email: storedEmail,
        token: storedToken,
        name: storedName,
        district: storedDistrict || null,
        bloodGroup: storedBloodGroup || null
      };
      setUser(storedUser);
    } else {
      // Clear invalid localStorage data
      localStorage.clear();
    }
  }, []);

  const login = (userData) => {
    // Backend sends _id, but Login.jsx transforms it to userId
    // Also handle cases where _id might come directly
    const id = userData.userId || userData._id || userData.id;
    
    // Validate that we have required fields
    if (!id || !userData.role || !userData.token) {
      console.error("Invalid user data received during login:", userData);
      toast.error("Login failed: Missing required user data. Please try again.");
      return;
    }

    // Format user object with userId
    const formattedUser = {
      userId: id,
      role: userData.role,
      email: userData.email,
      token: userData.token,
      name: userData.name || userData.username || "User",
      district: userData.district || null,
      bloodGroup: userData.bloodGroup || null
    };

    setUser(formattedUser);

    // Persist to localStorage
    localStorage.setItem("userId", formattedUser.userId);
    localStorage.setItem("userRole", formattedUser.role);
    localStorage.setItem("userEmail", formattedUser.email);
    localStorage.setItem("token", formattedUser.token);
    localStorage.setItem("userName", formattedUser.name);
    if (formattedUser.district) localStorage.setItem("userDistrict", formattedUser.district);
    if (formattedUser.bloodGroup) localStorage.setItem("userBloodGroup", formattedUser.bloodGroup);
  };

  const logout = () => {
    setUser(null);
    localStorage.clear();
  };

  return (
    <UserContext.Provider value={{ user, setUser, login, logout }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);