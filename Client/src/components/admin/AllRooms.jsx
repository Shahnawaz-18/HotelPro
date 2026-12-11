import { useEffect, useState } from "react";

import { MDBTable, MDBTableHead, MDBTableBody, MDBBtn } from "mdb-react-ui-kit";

import { Alert, Spin, Image } from "antd";

import { FaSyncAlt } from "react-icons/fa";

import api from "../../services/api";

import "../../styles/AllRooms.css";

function AllRooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRooms = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/getallrooms");

      if (
        response.data.status === false ||
        !Array.isArray(response.data.rooms)
      ) {
        throw new Error(response.data.msg || "Invalid room response.");
      }

      setRooms(response.data.rooms);
    } catch (error) {
      setError(
        error.response?.data?.msg || error.message || "Unable to fetch rooms.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  return (
    <div className="admin-rooms-card">
      <div className="admin-rooms-heading">
        <h3>All Rooms</h3>

        <MDBBtn color="primary" onClick={fetchRooms} disabled={loading}>
          <FaSyncAlt /> Refresh
        </MDBBtn>
      </div>

      {error && (
        <Alert message={error} type="error" showIcon className="mb-3" />
      )}

      {loading ? (
        <div className="admin-rooms-loading">
          <Spin size="large" />
        </div>
      ) : !error && rooms.length === 0 ? (
        <div className="admin-rooms-empty">
          <h5>No Rooms Found</h5>

          <p>Add a new room using the Add Room tab.</p>
        </div>
      ) : (
        rooms.length > 0 && (
          <>
            <p className="admin-rooms-count">
              Total Room Listings: {rooms.length}
            </p>

            <MDBTable
              responsive
              striped
              bordered
              hover
              align="middle"
              className="admin-rooms-table"
            >
              <MDBTableHead>
                <tr>
                  <th>S.No.</th>
                  <th>Room ID</th>
                  <th>Room Number</th>
                  <th>Photos</th>
                  <th>Room Type</th>
                  <th>Count</th>
                  <th>Rent Per Night</th>
                  <th>Description</th>
                  <th>Current Bookings</th>
                </tr>
              </MDBTableHead>

              <MDBTableBody>
                {rooms.map((room, index) => (
                  <tr key={room._id}>
                    <td>{index + 1}</td>

                    <td>{room._id}</td>

                    <td>{room.roomNumber}</td>

                    <td>
                      <div className="admin-room-photos">
                        <Image.PreviewGroup>
                          {room.photos?.length > 0 ? (
                            room.photos.map((photo, i) => (
                              <Image
                                key={i}
                                src={photo}
                                alt={`${room.type} ${i + 1}`}
                                width={85}
                                height={65}
                                fallback="/images/hotel1.jpg"
                                className="admin-room-image"
                              />
                            ))
                          ) : (
                            <Image
                              src="/images/hotel1.jpg"
                              alt="Room"
                              width={85}
                              height={65}
                              className="admin-room-image"
                            />
                          )}
                        </Image.PreviewGroup>
                      </div>
                    </td>

                    <td>{room.type}</td>

                    <td>{room.count}</td>

                    <td>₹{Number(room.rent).toLocaleString("en-IN")}</td>

                    <td className="admin-room-description">
                      {room.description}
                    </td>

                    <td>
                      {Array.isArray(room.currentbooking)
                        ? room.currentbooking.length
                        : 0}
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

export default AllRooms;
