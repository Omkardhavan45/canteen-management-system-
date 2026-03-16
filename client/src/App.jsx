import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from './pages/Home';
import AdminDashboard from "./pages/AdminDashboard";
import StaffDashboard from "./pages/StaffDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import ProtectedRoute from "./routes/ProtectedRoute";
import MenuManagement from "./pages/MenuManagement";
import "./styles/global.css"
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
        
          <Route path="/" element={<Home />}/>
          
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/staff"
            element={
              <ProtectedRoute role="staff">
                <StaffDashboard/>
              </ProtectedRoute>
            }
          />
     
     <Route
  path="/staff/menu"
  element={ <ProtectedRoute role="staff">
                <MenuManagement/> 
              </ProtectedRoute>}
/>
          <Route
            path="/student"
            element={
              <ProtectedRoute role="student">
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          
        </Routes>

        
      </AuthProvider>
      
    </BrowserRouter>
  );
}

export default App;