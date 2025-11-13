// frontend/src/pages/Dashboard.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const [stats, setStats] = useState({
    skillCards: 0,
    exchangeRequests: 0,
    unreadMessages: 0,
    streak: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  // In your Dashboard.jsx, update the fetchDashboardData function:
  const fetchDashboardData = async () => {
    try {
      console.log("🔄 Fetching dashboard data...");
      const [statsRes, activityRes] = await Promise.all([
        axios.get("http://localhost:8080/api/dashboard/stats"),
        axios.get("http://localhost:8080/api/dashboard/activity"),
      ]);

      console.log("✅ Dashboard stats:", statsRes.data);
      console.log("✅ Dashboard activity:", activityRes.data);

      setStats(statsRes.data);
      setRecentActivity(activityRes.data);
    } catch (error) {
      console.error("❌ Error fetching dashboard data:", error);
      // Fallback data
      setStats({
        skillCards: 2,
        exchangeRequests: 3,
        unreadMessages: 1,
        streak: 7,
      });
      setRecentActivity([
        {
          type: "skill_added",
          data: {
            skill_name: "React Development",
            message: "You added a new skill",
          },
          createdAt: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const renderStreak = (streak) => {
    if (streak >= 7) return "🔥 " + streak + " days!";
    if (streak >= 3) return "⭐ " + streak + " days";
    return streak + " day" + (streak !== 1 ? "s" : "");
  };

  if (loading) {
    return (
      <div className="dashboard">
        <div className="container">
          <div className="loading">Loading dashboard...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1>Welcome back, {user?.name}!</h1>
          <p>Here's what's happening with your skill exchanges</p>
        </div>

        {/* Streak Section */}
        <div className="streak-section">
          <div className="streak-card">
            <div className="streak-info">
              <h3>Current Streak</h3>
              <div className="streak-count">{renderStreak(stats.streak)}</div>
              <p>Keep logging in to maintain your streak!</p>
            </div>
            <div className="streak-visual">
              {[...Array(7)].map((_, i) => (
                <div
                  key={i}
                  className={`streak-day ${i < stats.streak ? "active" : ""}`}
                >
                  Day {i + 1}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <h3>My Skills</h3>
            <p className="stat-number">{stats.skillCards}</p>
            <Link to="/my-skills" className="stat-link">
              Manage Skills
            </Link>
          </div>

          <div className="stat-card">
            <h3>Exchange Requests</h3>
            <p className="stat-number">{stats.exchangeRequests}</p>
            <Link to="/notifications" className="stat-link">
              View Requests
            </Link>
          </div>

          <div className="stat-card">
            <h3>Unread Messages</h3>
            <p className="stat-number">{stats.unreadMessages}</p>
            <Link to="/messages" className="stat-link">
              View Messages
            </Link>
          </div>
        </div>

        <div className="dashboard-sections">
          <section className="recent-activity">
            <h2>Recent Activity</h2>
            {recentActivity.length > 0 ? (
              <div className="activity-list">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="activity-item">
                    {activity.type === "exchange_request" ? (
                      <div>
                        <p>
                          <strong>Exchange Request:</strong>{" "}
                          {activity.data.from_user_id.name}
                          wants to exchange skills
                        </p>
                        <small>
                          {new Date(activity.createdAt).toLocaleDateString()}
                        </small>
                      </div>
                    ) : (
                      <div>
                        <p>
                          <strong>Message:</strong> New message in conversation
                        </p>
                        <small>
                          {new Date(activity.createdAt).toLocaleDateString()}
                        </small>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-activity">
                <p>No recent activity</p>
                <Link to="/listings" className="btn btn-secondary">
                  Browse Listings
                </Link>
              </div>
            )}
          </section>

          <section className="quick-actions">
            <h2>Quick Actions</h2>
            <div className="action-buttons">
              <Link to="/add-skill" className="btn btn-primary">
                Add New Skill
              </Link>
              <Link to="/listings" className="btn btn-secondary">
                Browse Listings
              </Link>
              <Link to="/skills" className="btn btn-secondary">
                Explore Skills
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
