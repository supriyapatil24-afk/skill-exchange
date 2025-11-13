// frontend/src/pages/Notifications.jsx - FIXED VERSION
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./Notifications.css";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      console.log("🔄 Fetching notifications...");
      const response = await axios.get(
        "http://localhost:8080/api/notifications"
      );
      console.log("✅ Notifications received:", response.data);
      setNotifications(response.data);
    } catch (error) {
      console.error("❌ Error fetching notifications:", error);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      await axios.put(
        `http://localhost:8080/api/notifications/${notificationId}/read`
      );
      setNotifications((prev) =>
        prev.map((notif) =>
          notif._id === notificationId ? { ...notif, is_read: true } : notif
        )
      );
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await axios.put("http://localhost:8080/api/notifications/read-all");
      setNotifications((prev) =>
        prev.map((notif) => ({ ...notif, is_read: true }))
      );
      alert("All notifications marked as read!");
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
    }
  };

  const deleteNotification = async (notificationId) => {
    try {
      await axios.delete(
        `http://localhost:8080/api/notifications/${notificationId}`
      );
      setNotifications((prev) =>
        prev.filter((notif) => notif._id !== notificationId)
      );
    } catch (error) {
      console.error("Error deleting notification:", error);
    }
  };

  const handleRequestAction = async (requestId, action) => {
    try {
      await axios.put(
        `http://localhost:8080/api/exchange-requests/${requestId}/status`,
        {
          status: action,
        }
      );

      alert(`Request ${action} successfully!`);

      // Remove the notification
      setNotifications((prev) =>
        prev.filter((notif) => notif.data?.requestId !== requestId)
      );

      // Refresh notifications
      fetchNotifications();
    } catch (error) {
      console.error(`Error ${action}ing request:`, error);
      alert(`Failed to ${action} request. Please try again.`);
    }
  };

  const getNotificationTypeClass = (type) => {
    switch (type) {
      case "exchange_request":
        return "exchange";
      case "message":
        return "message";
      case "system":
        return "system";
      default:
        return "system";
    }
  };

  const formatTime = (date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now - new Date(date)) / (1000 * 60));

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const unreadCount = notifications.filter((notif) => !notif.is_read).length;

  if (loading) {
    return (
      <div className="notifications-page">
        <div className="loading-state">Loading notifications...</div>
      </div>
    );
  }

  return (
    <div className="notifications-page">
      <div className="notifications-header">
        <h1>
          Notifications
          {unreadCount > 0 && (
            <span
              className="notification-badge"
              style={{ marginLeft: "0.5rem" }}
            >
              {unreadCount}
            </span>
          )}
        </h1>

        <div className="notifications-actions">
          {unreadCount > 0 && (
            <button onClick={markAllAsRead} className="btn btn-secondary">
              Mark All as Read
            </button>
          )}
          <Link to="/messages" className="btn btn-primary">
            Go to Messages
          </Link>
        </div>
      </div>

      <div className="notifications-list">
        {notifications.length === 0 ? (
          <div className="empty-state">
            <h3>No notifications yet</h3>
            <p>
              When you receive messages or exchange requests, they'll appear
              here.
            </p>
            <Link
              to="/listings"
              className="btn btn-primary"
              style={{ marginTop: "1rem" }}
            >
              Browse Listings
            </Link>
          </div>
        ) : (
          notifications.map((notification) => (
            <div
              key={notification._id}
              className={`notification-item ${
                notification.is_read ? "" : "unread"
              }`}
            >
              <div className="notification-header">
                <div>
                  <h3 className="notification-title">{notification.title}</h3>
                  <div className="notification-meta">
                    <span
                      className={`notification-type ${getNotificationTypeClass(
                        notification.type
                      )}`}
                    >
                      {notification.type.replace("_", " ")}
                    </span>
                    <span className="notification-time">
                      {formatTime(notification.createdAt)}
                    </span>
                  </div>
                </div>
                {!notification.is_read && (
                  <button
                    onClick={() => markAsRead(notification._id)}
                    className="btn btn-sm btn-outline"
                    style={{ fontSize: "0.75rem", padding: "0.25rem 0.5rem" }}
                  >
                    Mark read
                  </button>
                )}
              </div>

              <p className="notification-message">{notification.message}</p>

              <div className="notification-actions">
                {notification.type === "exchange_request" && (
                  <>
                    <button
                      onClick={() =>
                        handleRequestAction(
                          notification.data?.requestId,
                          "accepted"
                        )
                      }
                      className="btn btn-success btn-sm"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() =>
                        handleRequestAction(
                          notification.data?.requestId,
                          "rejected"
                        )
                      }
                      className="btn btn-danger btn-sm"
                    >
                      Reject
                    </button>
                    <Link to="/messages" className="btn btn-secondary btn-sm">
                      Message
                    </Link>
                  </>
                )}
                {notification.type === "message" && (
                  <Link to="/messages" className="btn btn-primary btn-sm">
                    Reply
                  </Link>
                )}
                <button
                  onClick={() => deleteNotification(notification._id)}
                  className="btn btn-outline btn-sm"
                  style={{
                    color: "var(--error-color)",
                    borderColor: "var(--error-color)",
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Notifications;
