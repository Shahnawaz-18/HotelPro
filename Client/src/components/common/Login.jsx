import { useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import { TextField, Button, CircularProgress } from "@mui/material";

import { Alert } from "antd";

import { FaHotel } from "react-icons/fa";

import api from "../../services/api";

import "../../styles/Auth.css";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!formData.email || !formData.password) {
      setError("All fields are required.");

      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/Login", formData);

      if (response.data.status) {
        const { token, user } = response.data;

        localStorage.setItem("token", token);

        localStorage.setItem("user", JSON.stringify(user));

        alert("Login successful");

        if (user.userType === "Admin") {
          navigate("/adminhome", {
            replace: true,
          });
        } else {
          navigate("/userhome", {
            replace: true,
          });
        }
      } else {
        setError(response.data.msg || "Login failed");
      }
    } catch (error) {
      setError(error.response?.data?.msg || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-heading">
          <FaHotel className="auth-icon" />

          <h2>HotelPro Login</h2>

          <p>Login to your account</p>
        </div>

        {error && (
          <Alert message={error} type="error" showIcon className="auth-alert" />
        )}

        <form onSubmit={handleSubmit}>
          <TextField
            label="Email Address"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            fullWidth
            required
            margin="normal"
            autoComplete="email"
          />

          <TextField
            label="Password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            fullWidth
            required
            margin="normal"
            autoComplete="current-password"
          />

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={loading}
            className="auth-submit"
          >
            {loading ? <CircularProgress size={23} color="inherit" /> : "Login"}
          </Button>
        </form>

        <p className="auth-bottom">
          Don't have an account? <Link to="/signup">Sign Up</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
