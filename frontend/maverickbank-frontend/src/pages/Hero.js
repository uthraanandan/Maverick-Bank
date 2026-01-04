import React, { useState, useEffect } from "react";
import "./HomePage.css";

const quotes = [
  "Secure, Modern Online Banking",
  "Seamless Transactions Anytime, Anywhere",
  "Trusted by Thousands of Happy Customers",
  "Your Money, Your Control, 24/7"
];

function Hero() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % quotes.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="hero">
      <div className="hero-slider" style={{ transform: `translateX(-${index * 100}%)` }}>
        {quotes.map((q, i) => (
          <div className="hero-slide" key={i}>
            <h1 className="hero-title">{q}</h1>
            <p className="hero-subtitle">Maverick Bank offers seamless account management, transactions, and loans with top-level security and 24/7 support.</p>
            <button className="btn-primary">Get Started</button>
          </div>
        ))}
      </div>
      <div className="hero-dots">
        {quotes.map((_, i) => (
          <span
            key={i}
            className={`dot ${i === index ? "active" : ""}`}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </section>
  );
}

export default Hero;
