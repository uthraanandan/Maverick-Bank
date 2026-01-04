import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

const Profile = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const profile =
    location.state?.profile || JSON.parse(localStorage.getItem("profile"));

  if (!profile) {
    return (
      <div style={containerStyle}>
        <p>No profile data found. Please login from dashboard.</p>
        <HoverButton onClick={() => navigate("/customer")}>
          Go Back to Dashboard
        </HoverButton>
      </div>
    );
  }

  const sections = [
    { title: "Loans", desc: "View your loan details here", path: "/customer/loans" },
    { title: "Transactions", desc: "Track your recent transactions", path: "/customer/transactions" },
    { title: "Accounts", desc: "Check your account details", path: "/customer/accounts" },
    { title: "Beneficiaries", desc: "Manage your beneficiaries", path: "/customer/beneficiary" },
    { title: "Loan Applications", desc: "View and apply for loans", path: "/customer/loan-applications" },
  ];

  return (
    <div style={containerStyle}>
      <h2 style={headerStyle}>Profile Details</h2>
      <div style={profileCardStyle}>
        <p><strong>Customer ID:</strong> {profile.id}</p>
        <p><strong>Name:</strong> {profile.name}</p>
        <p><strong>Contact:</strong> {profile.contactNumber}</p>
        <p><strong>Aadhar:</strong> {profile.aadharNumber}</p>
        <p><strong>Address:</strong> {profile.address}</p>
      </div>
      <div style={gridStyle}>
        {sections.map((section, idx) => (
          <div key={idx} style={featureCardStyle}>
            <h3 style={{ margin: "10px 0" }}>{section.title}</h3>
            <p style={{ fontSize: "0.9rem", color: "#ccc", marginBottom: 12 }}>
              {section.desc}
            </p>
            <HoverButton
              onClick={() => navigate(section.path, { state: { profile } })}
            >
              View
            </HoverButton>
          </div>
        ))}
      </div>
      <div style={backButtonContainerStyle}>
        <HoverButton style={backButtonStyle} onClick={() => navigate("/customer")}>
          Go Back to Dashboard
        </HoverButton>
      </div>
    </div>
  );
};

const HoverButton = ({ children, onClick, style }) => {
  const [hover, setHover] = React.useState(false);

  return (
    <button
      onClick={onClick}
      style={{
        padding: "10px 22px",
        borderRadius: 10,
        border: "none",
        fontWeight: "600",
        fontSize: "1rem",
        cursor: "pointer",
        background: hover
          ? "linear-gradient(135deg, #f6d365 0%, #fda085 100%)"
          : "linear-gradient(135deg, #fbc158 0%, #f7991c 100%)",
        color: "#2a1e00",
        boxShadow: hover
          ? "0 5px 16px rgba(253, 160, 53, 0.7)"
          : "0 3px 10px rgba(247, 153, 28, 0.6)",
        transform: hover ? "scale(1.05)" : "scale(1)",
        transition: "all 0.3s ease",
        ...style,
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      type="button"
    >
      {children}
    </button>
  );
};

const containerStyle = {
  maxWidth: 1200, 
  margin: "40px auto",
  padding: 30,
  borderRadius: 12,
  backgroundColor: "#14213d",
  color: "#fff",
  boxShadow: "0 0 20px rgba(255,255,255,0.15)",
  textAlign: "center",
};

const headerStyle = {
  fontSize: "2rem",
  fontWeight: "700",
  marginBottom: 20,
};

const profileCardStyle = {
  background: "#1b2a4a",
  padding: "20px 25px",
  borderRadius: 8,
  marginBottom: 35,
  textAlign: "left",
  lineHeight: "1.6",
  boxShadow: "0 3px 8px rgba(0,0,0,0.3)",
};

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", 
  gap: "25px",
  marginBottom: 40,
};

const featureCardStyle = {
  background: "#1f2d4d",
  borderRadius: 12,
  padding: "20px 25px",
  boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
  textAlign: "center",
};

const backButtonContainerStyle = {
  display: "flex",
  justifyContent: "center",
};

const backButtonStyle = {
  minWidth: 300,
  padding: "14px 0",
  fontSize: "1.2rem",
  fontWeight: "700",
  borderRadius: 14,
};

export default Profile;
