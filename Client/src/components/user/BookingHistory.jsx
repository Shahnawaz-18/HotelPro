import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import { Container, Table } from "react-bootstrap";

import { Alert, Spin, Popconfirm, Tag } from "antd";

import api from "../../services/api";

import "../../styles/BookingHistory.css";

function BookingHistory() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [cancellingId, setCancellingId] = useState(null);

  // Fetch logged-in user's bookings
  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/getbookingsbyuserid");

      if (response.data.status) {
        setBookings(response.data.bookings || []);
      } else {
        setError("Unable to fetch bookings.");
      }
    } catch (error) {
      setError(error.response?.data?.msg || "Unable to load booking history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Cancel selected booking
  const cancelBooking = async (bookingid) => {
    try {
      setCancellingId(bookingid);
      setError("");
      setSuccess("");

      const response = await api.post("/cancelbooking", { bookingid });

      if (response.data.status) {
        setBookings((previous) =>
          previous.map((booking) =>
            booking._id === bookingid
              ? {
                  ...booking,
                  status: "cancelled",
                }
              : booking,
          ),
        );

        setSuccess("Booking cancelled successfully.");
      } else {
        setError(response.data.msg || "Unable to cancel booking.");
      }
    } catch (error) {
      setError(
        error.response?.data?.msg ||
          "Cancellation could not be confirmed. Refresh the booking list.",
      );
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <Container fluid className="booking-history-page">
      <h2 className="page-title">My Bookings</h2>

      <div className="booking-history-card">
        <div className="history-heading">
          <h4>Booking History</h4>

          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={fetchBookings}
            disabled={loading || cancellingId !== null}
          >
            Refresh
          </button>
        </div>

        {error && (
          <Alert message={error} type="error" showIcon className="mb-3" />
        )}

        {success && (
          <Alert
            message={success}
            type="success"
            showIcon
            closable
            onClose={() => setSuccess("")}
            className="mb-3"
          />
        )}

        {loading ? (
          <div className="history-loading">
            <Spin size="large" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="empty-bookings">
            <h4>No bookings found</h4>

            <p>You have not booked any rooms yet.</p>

            <Link to="/userhome" className="btn btn-primary">
              Browse Rooms
            </Link>
          </div>
        ) : (
          <Table
            striped
            bordered
            hover
            responsive
            className="booking-history-table"
          >
            <thead>
              <tr>
                <th>S.No.</th>
                <th>Booking ID</th>
                <th>Room Type</th>
                <th>Arrival Date</th>
                <th>Departure Date</th>
                <th>Total Days</th>
                <th>Total Amount</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {bookings.map((booking, index) => (
                <tr key={booking._id}>
                  <td>{index + 1}</td>

                  <td>
                    <Link
                      to={`/bookingstatus/${booking._id}`}
                      className="booking-id-link"
                    >
                      {booking._id}
                    </Link>
                  </td>

                  <td>{booking.type}</td>

                  <td>{booking.fromdate}</td>

                  <td>{booking.todate}</td>

                  <td>{booking.totaldays}</td>

                  <td>₹{booking.totalAmount}</td>

                  <td>{booking.phone}</td>

                  <td>
                    {booking.status === "cancelled" ? (
                      <Tag color="red">Cancelled</Tag>
                    ) : (
                      <Tag color="green">Active</Tag>
                    )}
                  </td>

                  <td>
                    {booking.status !== "cancelled" ? (
                      <Popconfirm
                        title="Cancel Booking"
                        description="Are you sure you want to cancel this booking?"
                        onConfirm={() => cancelBooking(booking._id)}
                        okText="Yes"
                        cancelText="No"
                        disabled={cancellingId !== null}
                      >
                        <button
                          type="button"
                          className="cancel-booking-btn"
                          disabled={cancellingId !== null}
                        >
                          {cancellingId === booking._id
                            ? "Cancelling..."
                            : "Cancel Booking"}
                        </button>
                      </Popconfirm>
                    ) : (
                      <span className="text-muted">Cancelled</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </div>
    </Container>
  );
}

export default BookingHistory;
