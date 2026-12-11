import { useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import { TextField, Button, MenuItem, CircularProgress } from "@mui/material";

import { Alert } from "antd";

import { FaHotel } from "react-icons/fa";

import api from "../../services/api";

import "../../styles/Auth.css";

function SignUp() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    c_password: "",
    phone: "",
    userType: "",
    adminSecret: "",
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

    const { name, email, password, c_password, phone, userType, adminSecret } =
      formData;

    // Required fields validation

    if (!name || !email || !password || !c_password || !phone || !userType) {
      setError("All fields are required.");

      return;
    }

    // Password validation

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");

      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      setError("Password must not exceed 72 bytes.");

      return;
    }

    // Confirm password validation

    if (password !== c_password) {
      setError("Passwords do not match.");

      return;
    }

    // Phone number validation

    if (!/^\d{10}$/.test(phone)) {
      setError("Enter a valid 10-digit phone number.");

      return;
    }

    // Admin registration validation

    if (userType === "Admin" && !adminSecret) {
      setError("Admin registration key is required.");

      return;
    }

    try {
      setLoading(true);

      const requestData = {
        name,
        email,
        password,
        c_password,
        phone: Number(phone),
        userType,
      };

      if (userType === "Admin") {
        requestData.adminSecret = adminSecret;
      }

      const response = await api.post("/SignUp", requestData);

      if (response.data.status) {
        alert("Account created successfully");

        navigate("/login");
      } else {
        setError(response.data.msg || "Registration failed");
      }
    } catch (error) {
      setError(error.response?.data?.msg || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card signup-card">
        <div className="auth-heading">
          <FaHotel className="auth-icon" />

          <h2>Create Account</h2>

          <p>Register with HotelPro</p>
        </div>

        {error && (
          <Alert message={error} type="error" showIcon className="auth-alert" />
        )}

        <form onSubmit={handleSubmit}>
          <TextField
            label="Full Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            fullWidth
            required
            margin="normal"
          />

          <TextField
            label="Email Address"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            fullWidth
            required
            margin="normal"
          />

          <TextField
            label="Phone Number"
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={handleChange}
            fullWidth
            required
            margin="normal"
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
            autoComplete="new-password"
          />

          <TextField
            label="Confirm Password"
            name="c_password"
            type="password"
            value={formData.c_password}
            onChange={handleChange}
            fullWidth
            required
            margin="normal"
            autoComplete="new-password"
          />

          <TextField
            select
            label="User Type"
            name="userType"
            value={formData.userType}
            onChange={handleChange}
            fullWidth
            required
            margin="normal"
          >
            <MenuItem value="Ordinary">Ordinary</MenuItem>

            <MenuItem value="Admin">Admin</MenuItem>
          </TextField>

          {formData.userType === "Admin" && (
            <TextField
              label="Admin Registration Key"
              name="adminSecret"
              type="password"
              value={formData.adminSecret}
              onChange={handleChange}
              fullWidth
              required
              margin="normal"
              autoComplete="off"
            />
          )}

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={loading}
            className="auth-submit"
          >
            {loading ? (
              <CircularProgress size={23} color="inherit" />
            ) : (
              "Sign Up"
            )}
          </Button>
        </form>

        <p className="auth-bottom">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}

export default SignUp;
