import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

const EmployeeProfile = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const profile = location.state?.profile;

  if (!profile) {
    return (
      <div style={containerStyle}>
        <p>No profile data found. Please login from dashboard.</p>
        <HoverButton onClick={() => navigate("/employee")}>Go Back to Dashboard</HoverButton>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <h2 style={{ marginBottom: 20 }}>Employee Profile</h2>
      <div style={cardStyle}>
        <p><strong>Employee ID:</strong> {profile.id}</p>
        <p><strong>Branch ID:</strong> {profile.branchId}</p>
        <p><strong>Name:</strong> {profile.name}</p>
        <p><strong>Position:</strong> {profile.position}</p>
      </div>
      <HoverButton onClick={() => navigate("/employee")}>Go Back to Dashboard</HoverButton>
    </div>
  );
};

/* Reusable stylish hover button, same as in EmployeeDashboard */
const HoverButton = ({ children, onClick }) => {
  const [hover, setHover] = React.useState(false);

  return (
    <button
      onClick={onClick}
      style={{
        padding: "14px 28px",
        borderRadius: 12,
        border: "none",
        fontWeight: "700",
        fontSize: "1.1rem",
        cursor: "pointer",
        background: hover
          ? "linear-gradient(135deg, #6b63ff 0%, #3b82f6 100%)"
          : "linear-gradient(135deg, #3b82f6 0%, #6b63ff 100%)",
        color: "#fff",
        boxShadow: hover
          ? "0 6px 20px rgba(107, 99, 255, 0.6)"
          : "0 4px 14px rgba(59, 130, 246, 0.5)",
        transform: hover ? "scale(1.06)" : "scale(1)",
        transition: "background 0.4s ease, box-shadow 0.4s ease, transform 0.3s ease",
        userSelect: "none",
        outline: "none",
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      type="button"
    >
      {children}
    </button>
  );
};

/* Styles */
const containerStyle = {
  maxWidth: 600,
  margin: "40px auto",
  padding: 30,
  borderRadius: 12,
  backgroundColor: "#14213d",
  color: "#fff",
  textAlign: "center",
  fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
  boxShadow: "0 8px 25px rgba(20, 33, 61, 0.75)",
};

const cardStyle = {
  background: "#1b2a4a",
  padding: "25px 30px",
  borderRadius: 12,
  marginBottom: 30,
  textAlign: "left",
  lineHeight: 1.6,
  boxShadow: "0 4px 15px rgba(0,0,0,0.25)",
  fontSize: "1.1rem",
};

export default EmployeeProfile;
