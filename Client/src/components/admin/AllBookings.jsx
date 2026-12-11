import { useEffect, useState } from "react";

import { MDBTable, MDBTableHead, MDBTableBody, MDBBtn } from "mdb-react-ui-kit";

import { Alert, Spin, Tag } from "antd";

import { FaSyncAlt } from "react-icons/fa";

import api from "../../services/api";

import "../../styles/AllBookings.css";

function AllBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/getallbookings");

      if (
        response.data.status === false ||
        !Array.isArray(response.data.bookings)
      ) {
        throw new Error(response.data.msg || "Invalid booking response.");
      }

      setBookings(response.data.bookings);
    } catch (error) {
      setError(
        error.response?.data?.msg ||
          error.message ||
          "Unable to fetch bookings.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  return (
    <div className="admin-bookings-card">
      <div className="admin-bookings-heading">
        <h3>All Bookings</h3>

        <MDBBtn color="primary" onClick={fetchBookings} disabled={loading}>
          <FaSyncAlt /> Refresh
        </MDBBtn>
      </div>

      {error && (
        <Alert message={error} type="error" showIcon className="mb-3" />
      )}

      {loading ? (
        <div className="admin-bookings-loading">
          <Spin size="large" />
        </div>
      ) : !error && bookings.length === 0 ? (
        <div className="admin-bookings-empty">
          <h5>No Bookings Found</h5>

          <p>Customer bookings will appear here.</p>
        </div>
      ) : (
        bookings.length > 0 && (
          <>
            <p className="admin-bookings-count">
              Total Bookings: {bookings.length}
            </p>

            <MDBTable
              responsive
              striped
              bordered
              hover
              align="middle"
              className="admin-bookings-table"
            >
              <MDBTableHead>
                <tr>
                  <th>S.No.</th>
                  <th>Booking ID</th>
                  <th>Customer Name</th>
                  <th>Room Type</th>
                  <th>Arrival Date</th>
                  <th>Departure Date</th>
                  <th>Total Days</th>
                  <th>Total Amount</th>
                  <th>Phone</th>
                  <th>Status</th>
                </tr>
              </MDBTableHead>

              <MDBTableBody>
                {bookings.map((booking, index) => (
                  <tr key={booking._id}>
                    <td>{index + 1}</td>

                    <td>{booking._id}</td>

                    <td>{booking.username}</td>

                    <td>{booking.type}</td>

                    <td>{booking.fromdate}</td>

                    <td>{booking.todate}</td>

                    <td>{booking.totaldays}</td>

                    <td>
                      ₹{Number(booking.totalAmount).toLocaleString("en-IN")}
                    </td>

                    <td>{booking.phone}</td>

                    <td>
                      {booking.status === "cancelled" ? (
                        <Tag color="red">Cancelled</Tag>
                      ) : booking.status === "booked" ? (
                        <Tag color="green">Active</Tag>
                      ) : (
                        <Tag>{booking.status}</Tag>
                      )}
                    </td>
                  </tr>
                ))}
              </MDBTableBody>
            </MDBTable>
          </>
        )
      )}
    </div>
  );
}

export default AllBookings;
