import { useEffect, useState } from "react";

import { Navigate, Outlet } from "react-router-dom";

import CircularProgress from "@mui/material/CircularProgress";

import { Alert } from "antd";

import api from "../../services/api";

function ProtectedRoute({ allowedRole }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const verifyUser = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        if (active) {
          setUser(null);
          setLoading(false);
        }

        return;
      }

      try {
        const response = await api.get("/getuser");

        if (!active) {
          return;
        }

        if (response.data.status && response.data.user) {
          setUser(response.data.user);

          localStorage.setItem("user", JSON.stringify(response.data.user));
        } else {
          localStorage.removeItem("token");
          localStorage.removeItem("user");

          setUser(null);
        }
      } catch (error) {
        if (!active) {
          return;
        }

        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");

          setUser(null);
        } else {
          setError(
            "Unable to verify your account. Please check the backend server and try again.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    verifyUser();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <CircularProgress />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5">
        <Alert message={error} type="error" showIcon />

        <button
          className="btn btn-primary mt-3"
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!user || !localStorage.getItem("token")) {
    return <Navigate to="/login" replace />;
  }

  if (!["Admin", "Ordinary"].includes(user.userType)) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.userType !== allowedRole) {
    return (
      <Navigate
        to={user.userType === "Admin" ? "/adminhome" : "/userhome"}
        replace
      />
    );
  }

  return <Outlet context={{ user }} />;
}

export default ProtectedRoute;
