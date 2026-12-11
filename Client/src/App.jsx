import { Routes, Route, Navigate } from "react-router-dom";

// Common Components
import Navbar from "./components/common/Navbar";
import Footer from "./components/common/Footer";
import Home from "./components/common/Home";
import Login from "./components/common/Login";
import SignUp from "./components/common/SignUp";
import ProtectedRoute from "./components/common/ProtectedRoute";

// User Components
import UserHome from "./components/user/UserHome";
import BookRoom from "./components/user/BookRoom";
import BookingStatus from "./components/user/BookingStatus";
import BookingHistory from "./components/user/BookingHistory";

// Admin Component
import AdminHome from "./components/admin/AdminHome";

import "./App.css";

function App() {
  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content">
        <Routes>
          {/* Public Routes */}

          <Route path="/" element={<Home />} />

          <Route path="/login" element={<Login />} />

          <Route path="/signup" element={<SignUp />} />

          {/* Ordinary User Routes */}

          <Route element={<ProtectedRoute allowedRole="Ordinary" />}>
            <Route path="/userhome" element={<UserHome />} />

            <Route path="/bookroom/:id" element={<BookRoom />} />

            <Route
              path="/bookingstatus/:bookingid"
              element={<BookingStatus />}
            />

            <Route path="/bookinghistory" element={<BookingHistory />} />
          </Route>

          {/* Admin Routes */}

          <Route element={<ProtectedRoute allowedRole="Admin" />}>
            <Route path="/adminhome" element={<AdminHome />} />
          </Route>

          {/* Invalid Route */}

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default App;
