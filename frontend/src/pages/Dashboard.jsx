import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();

  useEffect(() => {
    const role = localStorage.getItem("role");

    // Tenant or not logged in → redirect to login
    if (!role || role === "tenant") {
      const timer = setTimeout(() => navigate("/login"), 10000);
      return () => clearTimeout(timer);
    }
  }, [navigate]);

  // 🔴 Logout function
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("username");

    navigate("/"); // ✅ redirect to main home page
  };

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h1>
        Welcome {localStorage.getItem("username")} to Dashboard!
      </h1>

      <button
        onClick={handleLogout}
        style={{
          marginTop: "30px",
          padding: "10px 25px",
          fontSize: "16px",
          backgroundColor: "#0f766e",
          color: "white",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer"
        }}
      >
        Logout
      </button>
    </div>
  );
}
