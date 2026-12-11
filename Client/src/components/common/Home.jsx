import { useEffect, useState } from "react";

import { Container, Row, Col } from "react-bootstrap";

import { Link } from "react-router-dom";

import { Spin, Alert } from "antd";

import Carousel from "./Carousel";
import About from "./About";

import api from "../../services/api";

import "../../styles/Home.css";

function Home() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const getRooms = async () => {
      try {
        const response = await api.get("/getallrooms");

        if (response.data.status) {
          setRooms(response.data.rooms);
        }
      } catch (error) {
        setError("Unable to load rooms.");
      } finally {
        setLoading(false);
      }
    };

    getRooms();
  }, []);

  return (
    <>
      <Carousel />

      <About />

      <section className="rooms-section">
        <Container>
          <h2 className="page-title">Our Rooms</h2>

          {loading && (
            <div className="text-center">
              <Spin size="large" />
            </div>
          )}

          {error && <Alert message={error} type="error" showIcon />}

          {!loading && !error && rooms.length === 0 && (
            <p className="text-center">No rooms available.</p>
          )}

          <Row className="g-4">
            {rooms.map((room) => (
              <Col lg={4} md={6} key={room._id}>
                <div className="room-card">
                  <img
                    src={room.photos?.[0] || "/images/hotel1.jpg"}
                    alt={room.type}
                    className="room-image"
                    onError={(event) => {
                      event.currentTarget.onerror = null;

                      event.currentTarget.src = "/images/hotel1.jpg";
                    }}
                  />

                  <div className="room-content">
                    <h3>{room.type} Room</h3>

                    <p>Room Number: {room.roomNumber}</p>

                    <p>{room.description}</p>

                    <h4>₹{room.rent} / night</h4>

                    <Link to="/login" className="room-book-btn">
                      Book Now
                    </Link>
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>
    </>
  );
}

export default Home;
