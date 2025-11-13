// frontend/src/components/Navbar.jsx
import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();
  const { notifications } = useSocket();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/");
    setIsOpen(false);
  };

  const unreadNotifications = notifications.filter((n) => !n.is_read).length;

  // Close mobile menu when route changes
  React.useEffect(() => {
    setIsOpen(false);
  }, [location]);

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo" onClick={() => setIsOpen(false)}>
          SkillExchange
        </Link>

        <div className={`nav-menu ${isOpen ? "active" : ""}`}>
          {/* <Link
            to="/skills"
            className="nav-link"
            onClick={() => setIsOpen(false)}
          >
            Skills
          </Link> */}
          <Link
            to="/listings"
            className="nav-link"
            onClick={() => setIsOpen(false)}
          >
            Listings
          </Link>

          {user ? (
            <>
              <Link
                to="/dashboard"
                className="nav-link"
                onClick={() => setIsOpen(false)}
              >
                Dashboard
              </Link>
              <Link
                to="/add-skill"
                className="nav-link"
                onClick={() => setIsOpen(false)}
              >
                Add Skill
              </Link>
              <Link
                to="/my-skills"
                className="nav-link"
                onClick={() => setIsOpen(false)}
              >
                My Skills
              </Link>
              <Link
                to="/messages"
                className="nav-link"
                onClick={() => setIsOpen(false)}
              >
                Messages
              </Link>
              <Link
                to="/notifications"
                className="nav-link notification-link"
                onClick={() => setIsOpen(false)}
              >
                Notifications
                {unreadNotifications > 0 && (
                  <span className="notification-badge">
                    {unreadNotifications}
                  </span>
                )}
              </Link>
              <button onClick={handleLogout} className="nav-link logout-btn">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="nav-link"
                onClick={() => setIsOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="nav-link"
                onClick={() => setIsOpen(false)}
              >
                Register
              </Link>
            </>
          )}
        </div>

        <div
          className={`nav-hamburger ${isOpen ? "active" : ""}`}
          onClick={() => setIsOpen(!isOpen)}
        >
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
