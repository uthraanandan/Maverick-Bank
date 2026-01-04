import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./HomePage.css";

function HomePage() {
  const navigate = useNavigate();


  const quotes = [
    {
      title: "Secure, Modern Online Banking",
      subtitle:
        "Maverick Bank offers seamless account management, transactions, and loans with top-level security and 24/7 support.",
    },
    {
      title: "Your Money, Your Control",
      subtitle:
        "Track your spending, manage your accounts, and stay in control with Maverick Bank’s smart tools.",
    },
    {
      title: "Loans Made Easy",
      subtitle:
        "Apply for personal and business loans quickly with transparent approval processes.",
    },
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % quotes.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [quotes.length]);

  return (
    <div className="homepage">
      <nav className="navbar">
        <div className="logo">MAVERICK BANK</div>
        <div className="menu-toggle" onClick={() => {
        document.querySelector(".nav-links").classList.toggle("active");
      }}>
        ☰
      </div>
      <ul className="nav-links">
        <li><a href="#hero">Home</a></li>
        <li><a href="#about">About Us</a></li>
        <li><a href="#services">Services</a></li>
        <li><a href="#contact">Contact</a></li>
        <li><a href="/login">Login</a></li>
        <li><a href="/register">Register</a></li>
      </ul>
      </nav>
      <section id="hero" className="hero">
        <div className="hero-slider">
          <div
            className="slide-container"
            style={{
              transform: `translateX(-${activeIndex * 100}%)`,
            }}
          >
            {quotes.map((quote, index) => (
              <div key={index} className="hero-slide">
                <h1 className="hero-title">
                  {quote.title.split(" ").map((word, i) =>
                    word === "Online" || word === "Banking" || word === "Control" || word === "Easy" ? (
                      <span key={i}>{word} </span>
                    ) : (
                      word + " "
                    )
                  )}
                </h1>
                <p className="hero-subtitle">{quote.subtitle}</p>
                <button
                  className="btn-primary"
                  onClick={() => navigate("/login")}
                >
                  Get Started
                </button>
              </div>
            ))}
          </div>
          <div className="hero-dots">
            {quotes.map((_, index) => (
              <span
                key={index}
                className={`dot ${activeIndex === index ? "active" : ""}`}
                onClick={() => setActiveIndex(index)}
              ></span>
            ))}
          </div>
        </div>
      </section>
      <section id="about" className="about">
        <h2>About Us</h2>
        <p>
          Maverick Bank is built on trust, security, and innovation. We combine
          cutting-edge technology with financial expertise to deliver world-class
          banking services.
        </p>
        <div className="about-cards">
          <div className="card">🔒 Secure Transactions</div>
          <div className="card">⚡ Fast Processing</div>
          <div className="card">🤝 Customer First</div>
        </div>
      </section>

      <section id="services" className="services">
        <h2>Our Services</h2>
        <div className="service-grid">
          <div className="service-card">
            🔐 <strong>Secure Banking</strong>
            <p>Advanced encryption and fraud protection to keep your money safe.</p>
          </div>
          <div className="service-card">
            💸 <strong>Easy Payments</strong>
            <p>Pay bills and transfer money instantly with just a few clicks.</p>
          </div>
          <div className="service-card">
            📱 <strong>Mobile Banking</strong>
            <p>Access your account anytime, anywhere with our mobile app.</p>
          </div>
          <div className="service-card">
            💰 <strong>Loans & Credit</strong>
            <p>Flexible loan options and credit facilities tailored to your needs.</p>
          </div>
          <div className="service-card">
            🌍 <strong>Global Access</strong>
            <p>Seamless international transfers and worldwide banking support.</p>
          </div>
          <div className="service-card">
            🕒 <strong>24/7 Support</strong>
            <p>Our team is always available to assist you anytime, day or night.</p>
          </div>
        </div>
      </section>

      <section id="contact" className="contact">
        <h2>Contact Us</h2>
        <p>Have questions? We’re here to help 24/7.</p>
        <form className="contact-form">
          <input type="text" placeholder="Your Name" required />
          <input type="email" placeholder="Your Email" required />
          <textarea placeholder="Your Message" rows="4"></textarea>
          <button type="submit" className="btn-primary">
            Send Message
          </button>
        </form>
      </section>

      <footer className="footer">
        <p>© 2025 Maverick Bank. All Rights Reserved.</p>
        <div className="socials"> 🌐 🔗 📱 </div>
      </footer>
    </div>
  );
}

export default HomePage;
