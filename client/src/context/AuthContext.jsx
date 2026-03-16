import { createContext, useState, useContext, useEffect } from "react";
import axios from "../api/axios";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser]     = useState(undefined);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get("/auth/me");
        setUser(res.data);
        console.log("setting user from authContext ",res.data);
        
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  const login = async (data) => {
    const res = await axios.post("/auth/login", data);
    setUser(res.data);
    redirectByRole(res.data.role);
  };

  const register = async (data) => {
    await axios.post("/auth/register", data);
    navigate("/login");
  };

  const logout = async () => {
    await axios.post("/auth/logout");
    setUser(null);
    navigate("/login");
  };

  const redirectByRole = (role) => {
    if (role === "admin") navigate("/admin");
    else if (role === "staff") navigate("/staff");
    else navigate("/student");
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);