import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

import { Container, Row, Col } from "react-bootstrap";

import { Alert, Spin } from "antd";

import api from "../../services/api";

import "../../styles/GetRooms.css";

function GetRooms() {
  const navigate = useNavigate();

  const [rooms, setRooms] = useState([]);
  const [allRooms, setAllRooms] = useState([]);

  const [fromdate, setFromdate] = useState("");
  const [todate, setTodate] = useState("");
  const [type, setType] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  // Fetch all rooms
  const fetchRooms = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/getallrooms");

      if (response.data.status) {
        const roomList = response.data.rooms || [];

        setRooms(roomList);
        setAllRooms(roomList);
      } else {
        setError("Unable to fetch rooms.");
      }
    } catch (error) {
      setError(error.response?.data?.msg || "Unable to load rooms.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  // Get unique room types
  const roomTypes = [...new Set(allRooms.map((room) => room.type))];

  // Search available rooms
  const searchRooms = async (event) => {
    event.preventDefault();

    setError("");
    setSearched(false);

    if (!fromdate || !todate) {
      setError("Please select arrival and departure dates.");

      return;
    }

    if (fromdate < today) {
      setError("Arrival date cannot be in the past.");

      return;
    }

    if (todate <= fromdate) {
      setError("Departure date must be after arrival date.");

      return;
    }

    try {
      setLoading(true);

      const params = {
        fromdate,
        todate,
      };

      if (type) {
        params.type = type;
      }

      const response = await api.get("/availablerooms", { params });

      if (response.data.status) {
        setRooms(response.data.rooms || []);
        setSearched(true);
      } else {
        setError("Unable to check availability.");
      }
    } catch (error) {
      setError(
        error.response?.data?.msg || "Unable to check room availability.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Reset search
  const resetSearch = () => {
    setFromdate("");
    setTodate("");
    setType("");
    setSearched(false);
    setError("");
    setRooms(allRooms);
  };

  // Navigate to booking page
  const handleBookRoom = (room) => {
    if (!searched || !fromdate || !todate) {
      setError("Please search available rooms using your dates first.");

      document.getElementById("available-rooms")?.scrollIntoView({
        behavior: "smooth",
      });

      return;
    }

    const params = new URLSearchParams({
      fromdate,
      todate,
    });

    navigate(`/bookroom/${room._id}?${params.toString()}`);
  };

  return (
    <section className="getrooms-section" id="available-rooms">
      <Container>
        <h2 className="page-title">Available Rooms</h2>

        <form className="room-search-form" onSubmit={searchRooms}>
          <Row className="g-3 align-items-end">
            <Col lg={3} md={6}>
              <label htmlFor="arrival">Arrival Date</label>

              <input
                id="arrival"
                type="date"
                className="form-control"
                value={fromdate}
                min={today}
                required
                disabled={loading}
                onChange={(event) => {
                  setFromdate(event.target.value);

                  setSearched(false);
                }}
              />
            </Col>

            <Col lg={3} md={6}>
              <label htmlFor="departure">Departure Date</label>

              <input
                id="departure"
                type="date"
                className="form-control"
                value={todate}
                min={fromdate || today}
                required
                disabled={loading}
                onChange={(event) => {
                  setTodate(event.target.value);

                  setSearched(false);
                }}
              />
            </Col>

            <Col lg={3} md={6}>
              <label htmlFor="room-type">Room Type</label>

              <select
                id="room-type"
                className="form-select"
                value={type}
                disabled={loading}
                onChange={(event) => {
                  setType(event.target.value);
                  setSearched(false);
                }}
              >
                <option value="">All Room Types</option>

                {roomTypes.map((roomType) => (
                  <option key={roomType} value={roomType}>
                    {roomType}
                  </option>
                ))}
              </select>
            </Col>

            <Col lg={3} md={6}>
              <button
                type="submit"
                className="search-room-btn"
                disabled={loading}
              >
                Search Rooms
              </button>
            </Col>
          </Row>

          <button
            type="button"
            className="btn btn-outline-secondary mt-3"
            onClick={resetSearch}
            disabled={loading}
          >
            Reset
          </button>
        </form>

        {error && (
          <Alert message={error} type="error" showIcon className="mb-4" />
        )}

        {loading ? (
          <div className="rooms-loading">
            <Spin size="large" />
          </div>
        ) : (
          <>
            {searched && (
              <p className="search-result-text">
                {rooms.length} room listings available for selected dates.
              </p>
            )}

            {rooms.length === 0 && (
              <Alert
                message="No rooms available"
                description="Try selecting different dates or another room type."
                type="info"
                showIcon
              />
            )}

            <Row className="g-4">
              {rooms.map((room) => (
                <Col lg={4} md={6} key={room._id}>
                  <div className="user-room-card">
                    <img
                      src={room.photos?.[0] || "/images/hotel1.jpg"}
                      alt={`${room.type} Room`}
                      className="user-room-image"
                      onError={(event) => {
                        const image = event.currentTarget;

                        if (image.dataset.fallback) {
                          return;
                        }

                        image.dataset.fallback = "true";

                        image.src = "/images/hotel1.jpg";
                      }}
                    />

                    <div className="user-room-content">
                      <h3>{room.type} Room</h3>

                      <p>Room Number: {room.roomNumber}</p>

                      <p>{room.description}</p>

                      <p>
                        {searched ? "Available Rooms: " : "Total Rooms: "}

                        {searched ? room.availableCount : room.count}
                      </p>

                      <h4>₹{room.rent} / night</h4>

                      <button
                        type="button"
                        className="user-book-btn"
                        onClick={() => handleBookRoom(room)}
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          </>
        )}
      </Container>
    </section>
  );
}

export default GetRooms;
