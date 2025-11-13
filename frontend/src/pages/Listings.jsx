// frontend/src/pages/Listings.jsx - UPDATED WITH NEW SKILL CARD STRUCTURE
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./Listings.css";

const Listings = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: "",
  });
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchListings();
    }
  }, [user, filters]);

  const fetchListings = async () => {
    try {
      console.log("🔄 Fetching listings...");
      const response = await axios.get("http://localhost:8080/api/skill-cards");
      console.log("✅ Listings received:", response.data);
      setListings(response.data);
    } catch (error) {
      console.error("❌ Error fetching listings:", error);
      setListings([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterType]: value,
    }));
  };

  const handleSendRequest = async (listing) => {
    if (!user) {
      alert("Please login to send exchange requests");
      return;
    }

    // Don't allow requesting your own skills
    if (listing.user_id._id === user.id) {
      alert("You cannot send exchange requests for your own skills");
      return;
    }

    try {
      const message = prompt(
        `Enter a message for your exchange request:\n\nYou: Want to learn "${listing.learn_title}"\nThey: Will teach you "${listing.teach_title}"`
      );
      if (!message) return;

      await axios.post("http://localhost:8080/api/exchange-requests", {
        to_user_id: listing.user_id._id,
        wanted_skill_id: listing._id,
        message: message,
      });

      alert("Exchange request sent successfully! The user will be notified.");
    } catch (error) {
      console.error("Error sending exchange request:", error);
      alert(error.response?.data?.message || "Failed to send exchange request");
    }
  };

  const categories = [
    "Programming",
    "Design",
    "Languages",
    "Music",
    "Sports",
    "Cooking",
    "Arts",
    "Business",
    "Other",
  ];

  // Apply filters
  const filteredListings = listings.filter((listing) => {
    if (filters.category && listing.category !== filters.category) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="listings-page">
        <div className="loading-state">Loading listings...</div>
      </div>
    );
  }

  return (
    <div className="listings-page">
      <div className="listings-header">
        <div>
          <h1>Skill Exchange Listings</h1>
          <p>Connect with people who want to share their skills</p>
        </div>
        {user && (
          <Link to="/add-skill" className="btn btn-primary">
            Create Skill Card
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="listings-filters">
        <div className="filter-group">
          <label>Category</label>
          <select
            value={filters.category}
            onChange={(e) => handleFilterChange("category", e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="listings-grid">
        {filteredListings.length === 0 ? (
          <div className="empty-state">
            <h3>No listings available</h3>
            <p>Be the first to create a skill card!</p>
            {!user && (
              <Link to="/register" className="btn btn-primary">
                Join Now
              </Link>
            )}
          </div>
        ) : (
          filteredListings.map((listing) => (
            <div key={listing._id} className="listing-card">
              <div className="listing-header">
                <span className="listing-category">{listing.category}</span>
                {listing.user_id._id === user?.id && (
                  <span className="your-listing-badge">Your Listing</span>
                )}
              </div>

              {/* Teaching Section */}
              <div className="listing-section teach-section">
                <h4 className="section-title">🎯 I Can Teach</h4>
                <h3 className="listing-title">{listing.teach_title}</h3>
                <p className="listing-description">
                  {listing.teach_description}
                </p>
              </div>

              {/* Learning Section */}
              <div className="listing-section learn-section">
                <h4 className="section-title">📚 I Want to Learn</h4>
                <h3 className="listing-title">{listing.learn_title}</h3>
                <p className="listing-description">
                  {listing.learn_description}
                </p>
              </div>

              <div className="listing-user">
                <div className="user-info">
                  <strong>{listing.user_id?.name || "Unknown User"}</strong>
                  <span>
                    {listing.user_id?.location || "No location specified"}
                  </span>
                </div>
              </div>

              {listing.tags && listing.tags.length > 0 && (
                <div className="listing-tags">
                  {listing.tags.map((tag, index) => (
                    <span key={index} className="listing-tag">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="listing-meta">
                <span className="listing-date">
                  Created {new Date(listing.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div className="listing-actions">
                {/* Show request button only for other users' skills */}
                {listing.user_id._id !== user?.id ? (
                  <button
                    onClick={() => handleSendRequest(listing)}
                    className="btn btn-primary"
                  >
                    Request Exchange
                  </button>
                ) : (
                  <Link to="/my-skills" className="btn btn-secondary">
                    Manage Card
                  </Link>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Listings;
