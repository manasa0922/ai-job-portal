import React from "react";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn"); // ✅ remove login
    navigate("/"); // go back to login
  };

  return (
    <div style={{ textAlign: "center", marginTop: "100px" }}>
      <h1>Welcome to Dashboard 🎉</h1>
      <p>You are successfully logged in</p>
      <button onClick={() => navigate("/analyze")}>
        Go to AI Analyzer
      </button>{" "}
      <br />
      <br />
      <button onClick={handleLogout} style={{ marginTop: "20px" }}>
        Logout
      </button>
    </div>
  );
}

export default Dashboard;
