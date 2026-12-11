import { useEffect, useState } from "react";

import { Link, useParams } from "react-router-dom";

import { Container } from "react-bootstrap";

import { Alert, Spin } from "antd";

import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";

import api from "../../services/api";

import "../../styles/BookingStatus.css";

function BookingStatus() {
  const { bookingid } = useParams();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchBooking = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/getbookingsbyuserid");

        if (!response.data.status) {
          throw new Error("Unable to fetch booking.");
        }

        const bookingList = response.data.bookings || [];

        const selectedBooking = bookingList.find(
          (item) => item._id === bookingid,
        );

        if (!active) {
          return;
        }

        if (!selectedBooking) {
          setError("Booking not found.");
        } else {
          setBooking(selectedBooking);
        }
      } catch (error) {
        if (active) {
          setError(
            error.response?.data?.msg || "Unable to fetch booking details.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchBooking();

    return () => {
      active = false;
    };
  }, [bookingid]);

  if (loading) {
    return (
      <div className="loading-container">
        <Spin size="large" />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <Container className="booking-status-page">
        <Alert message={error || "Booking not found"} type="error" showIcon />

        <Link to="/bookinghistory" className="btn btn-primary mt-3">
          My Bookings
        </Link>
      </Container>
    );
  }

  const cancelled = booking.status === "cancelled";

  return (
    <Container className="booking-status-page">
      <div className="booking-status-card">
        {cancelled ? (
          <FaTimesCircle className="booking-cancel-icon" />
        ) : (
          <FaCheckCircle className="booking-success-icon" />
        )}

        <h2>{cancelled ? "Booking Cancelled" : "Booking Successful!"}</h2>

        <p>
          {cancelled
            ? "This reservation has been cancelled."
            : "Your room reservation has been confirmed."}
        </p>

        <hr />

        <div className="confirmation-details">
          <p>
            <strong>Booking ID:</strong> {booking._id}
          </p>

          <p>
            <strong>Customer Name:</strong> {booking.username}
          </p>

          <p>
            <strong>Room Type:</strong> {booking.type}
          </p>

          <p>
            <strong>Arrival Date:</strong> {booking.fromdate}
          </p>

          <p>
            <strong>Departure Date:</strong> {booking.todate}
          </p>

          <p>
            <strong>Total Days:</strong> {booking.totaldays}
          </p>

          <p>
            <strong>Total Amount:</strong> ₹{booking.totalAmount}
          </p>

          <p>
            <strong>Status:</strong>{" "}
            <span className={cancelled ? "text-danger" : "text-success"}>
              {cancelled ? "Cancelled" : "Active"}
            </span>
          </p>
        </div>

        <div className="confirmation-actions">
          <Link to="/bookinghistory" className="btn btn-success">
            My Bookings
          </Link>

          <Link to="/userhome" className="btn btn-outline-primary">
            Back to Rooms
          </Link>
        </div>
      </div>
    </Container>
  );
}

export default BookingStatus;
