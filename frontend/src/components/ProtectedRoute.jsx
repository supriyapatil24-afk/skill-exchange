// frontend/src/components/ProtectedRoute.jsx - UPDATED
import { useAuth } from "../context/AuthContext";
import { Navigate, useLocation } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  console.log("🛡️ ProtectedRoute check:", {
    user: user ? "exists" : "null",
    loading,
    path: location.pathname,
  });

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  if (!user) {
    console.log("❌ No user, redirecting to login");
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  console.log("✅ User authenticated, rendering children");
  return children;
};

export default ProtectedRoute;
