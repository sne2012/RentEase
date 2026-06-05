import React, { useEffect } from "react";
import { Routes, Route, useNavigate, useLocation, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import LoginTenant from "./pages/LoginTenant";
import RegisterTenant from "./pages/RegisterTenant";
import LoginAgent from "./pages/LoginAgent";
import RegisterAgent from "./pages/RegisterAgent";
import LoginOwner from "./pages/LoginOwner";
import RegisterOwner from "./pages/RegisterOwner";
import LoginAdmin from "./pages/LoginAdmin";
import RoleSelect from "./pages/RoleSelect";
import Properties from "./pages/Properties";
import PropertyDetails from "./pages/PropertyDetails";
import TenantDashboard from "./pages/TenantDashboard";
import AgentDashboard from "./pages/AgentDashboard";
import OwnerDashboard from "./pages/OwnerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import BookingStatus from "./pages/BookingStatus";
import AddProperty from "./pages/AddProperty";
import EditProperty from "./pages/EditProperty";
import ChatPage from "./pages/ChatPage";
import RentEaseChatbot from "./components/RentEaseChatbot";
import { Toaster } from "react-hot-toast";

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect to role selection after 10 seconds if not logged in
  useEffect(() => {
    const role = localStorage.getItem('role');

    // Define paths where we don't want to auto-redirect
    const publicPaths = [
      "/select-role",
      "/tenant/login",
      "/tenant/register",
      "/agent/login",
      "/agent/register",
      "/owner/login",
      "/owner/register",
      "/admin/login"
    ];

    // If not logged in and not on a public path
    if (!role && !publicPaths.includes(location.pathname)) {
      const timer = setTimeout(() => {
        // Redouble-check session before moving
        if (!localStorage.getItem('role')) {
          navigate("/select-role");
        }
      }, 10000); // 10 seconds

      return () => clearTimeout(timer);
    }
  }, [location.pathname, navigate]);

  // Secret Admin Access (Ctrl + Shift + A)
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl + Shift + A to open Admin Login
      if (e.ctrlKey && e.shiftKey && (e.code === "KeyA" || e.key === "A")) {
        navigate("/admin/login");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navigate]);

  const RoleAccess = ({ children, allowedRoles, restrictedTo = [] }) => {
    const role = localStorage.getItem('role');

    // If strict role required (e.g. Dashboard access)
    if (allowedRoles && !allowedRoles.includes(role)) {
      if (role === 'agent') return <Navigate to="/agent/dashboard" replace />;
      if (role === 'owner') return <Navigate to="/owner/dashboard" replace />;
      if (role === 'tenant') return <Navigate to="/tenant/dashboard" replace />;
      return <Navigate to="/select-role" replace />;
    }

    // If strictly Restricted for specific roles (e.g. Home/Properties blocked for Agent/Owner)
    if (restrictedTo.includes(role)) {
      if (role === 'agent') return <Navigate to="/agent/dashboard" replace />;
      if (role === 'owner') return <Navigate to="/owner/dashboard" replace />;
    }

    return children;
  };

  return (
    <>
      <Routes>
        {/* Public Pages - Blocked for Agents/Owners */}
        <Route path="/" element={<RoleAccess restrictedTo={['agent', 'owner']}><Home /></RoleAccess>} />
        <Route path="/properties" element={<RoleAccess restrictedTo={['agent', 'owner']}><Properties /></RoleAccess>} />
        <Route path="/properties/:id" element={<RoleAccess restrictedTo={['agent', 'owner']}><PropertyDetails /></RoleAccess>} />

        {/* Auth Pages - Always Allowed (or could redirect if already logged in, handled by useEffect partially) */}
        <Route path="/select-role" element={<RoleSelect />} />
        <Route path="/tenant/login" element={<LoginTenant />} />
        <Route path="/tenant/register" element={<RegisterTenant />} />
        <Route path="/agent/login" element={<LoginAgent />} />
        <Route path="/agent/register" element={<RegisterAgent />} />
        <Route path="/owner/login" element={<LoginOwner />} />
        <Route path="/owner/register" element={<RegisterOwner />} />
        <Route path="/admin/login" element={<LoginAdmin />} />

        {/* Dashboards - Protected */}
        <Route path="/tenant/dashboard" element={<RoleAccess allowedRoles={['tenant']}><TenantDashboard /></RoleAccess>} />

        <Route path="/agent/dashboard" element={<RoleAccess allowedRoles={['agent']}><AgentDashboard /></RoleAccess>} />

        <Route path="/owner/dashboard" element={<RoleAccess allowedRoles={['owner']}><OwnerDashboard /></RoleAccess>} />

        <Route path="/admin" element={<AdminDashboard />} />

        {/* Common Routes */}
        <Route path="/booking-status/:id" element={<BookingStatus />} />

        {/* Property Management - Who can access? Owner/Agent primarily, but let's check */}
        <Route path="/add-property" element={<AddProperty />} />  {/* Assuming AddProperty handles its own access or is protected? User said "nothing else". */}
        <Route path="/edit-property/:id" element={<EditProperty />} />

        {/* Chat Page */}
        <Route path="/chat" element={<ChatPage />} />
      </Routes>
      <Toaster position="top-center" />
      <RentEaseChatbot />
    </>
  );
}
