// frontend/src/pages/Home.jsx
import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-content">
          <h1>Share Your Skills, Learn Together</h1>
          <p>
            Connect with people in your community to exchange knowledge and grow
            together.
          </p>
          {user ? (
            <div className="hero-buttons">
              <Link to="/dashboard" className="btn btn-primary">
                Go to Dashboard
              </Link>
              <Link to="/listings" className="btn btn-secondary">
                Browse Listings
              </Link>
            </div>
          ) : (
            <div className="hero-buttons">
              <Link to="/register" className="btn btn-primary">
                Get Started
              </Link>
              <Link to="/login" className="btn btn-secondary">
                Sign In
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="features">
        <div className="container">
          <h2>How It Works</h2>
          <div className="features-grid">
            <div className="feature-card">
              <h3>Add Your Skills</h3>
              <p>Share what you're good at and what you'd like to learn</p>
            </div>
            <div className="feature-card">
              <h3>Find Partners</h3>
              <p>Connect with people who have skills you want to learn</p>
            </div>
            <div className="feature-card">
              <h3>Exchange Knowledge</h3>
              <p>Arrange skill exchanges and learn from each other</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
