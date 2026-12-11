import { useEffect, useState } from "react";

import {
  useParams,
  useSearchParams,
  useNavigate,
  useOutletContext,
} from "react-router-dom";

import { Container, Row, Col, Carousel } from "react-bootstrap";

import { Alert, Spin } from "antd";

import api from "../../services/api";

import CardDetails from "./CardDetails";

import "../../styles/BookRoom.css";

function BookRoom() {
  const { id } = useParams();

  const { user } = useOutletContext();

  const [searchParams] = useSearchParams();

  const navigate = useNavigate();

  const fromdate = searchParams.get("fromdate");
  const todate = searchParams.get("todate");

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showPayment, setShowPayment] = useState(false);

  const totaldays = (new Date(todate) - new Date(fromdate)) / 86400000;

  const dateFormat = /^\d{4}-\d{2}-\d{2}$/;

  const validDates =
    fromdate &&
    todate &&
    dateFormat.test(fromdate) &&
    dateFormat.test(todate) &&
    Number.isFinite(totaldays) &&
    totaldays > 0;

  // Fetch selected room
  useEffect(() => {
    let active = true;

    const fetchRoom = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/getroombyid/${id}`);

        if (!active) {
          return;
        }

        if (response.data.status) {
          setRoom(response.data.room);
        } else {
          setError("Room not found.");
        }
      } catch (error) {
        if (active) {
          setError(
            error.response?.data?.msg || "Unable to fetch room details.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchRoom();

    return () => {
      active = false;
    };
  }, [id]);

  if (!validDates) {
    return (
      <Container className="booking-page">
        <Alert
          message="Invalid booking dates"
          description="Please select your arrival and departure dates again."
          type="error"
          showIcon
        />

        <button
          className="btn btn-primary mt-3"
          onClick={() => navigate("/userhome")}
        >
          Back to Rooms
        </button>
      </Container>
    );
  }

  if (loading) {
    return (
      <div className="loading-container">
        <Spin size="large" />
      </div>
    );
  }

  if (error || !room) {
    return (
      <Container className="booking-page">
        <Alert message={error || "Room not found"} type="error" showIcon />

        <button
          className="btn btn-primary mt-3"
          onClick={() => navigate("/userhome")}
        >
          Back to Rooms
        </button>
      </Container>
    );
  }

  const totalAmount = totaldays * room.rent;

  const photos = room.photos?.length ? room.photos : ["/images/hotel1.jpg"];

  return (
    <Container className="booking-page">
      <h2 className="page-title">Book Your Room</h2>

      <Row className="g-4">
        <Col lg={7}>
          <div className="booking-room-card">
            <Carousel
              interval={null}
              indicators={photos.length > 1}
              controls={photos.length > 1}
            >
              {photos.map((photo, index) => (
                <Carousel.Item key={index}>
                  <img
                    src={photo}
                    alt={`Room ${index + 1}`}
                    className="booking-room-image"
                    onError={(event) => {
                      const image = event.currentTarget;

                      if (image.dataset.fallback) {
                        return;
                      }

                      image.dataset.fallback = "true";

                      image.src = "/images/hotel1.jpg";
                    }}
                  />
                </Carousel.Item>
              ))}
            </Carousel>

            <div className="booking-room-content">
              <h2>{room.type} Room</h2>

              <p>Room Number: {room.roomNumber}</p>

              <p>{room.description}</p>

              <h4>₹{room.rent} / night</h4>
            </div>
          </div>
        </Col>

        <Col lg={5}>
          <div className="booking-summary">
            <h3>Booking Details</h3>

            <hr />

            <p>
              <strong>Name:</strong> {user.name}
            </p>

            <p>
              <strong>Phone:</strong> {user.phone}
            </p>

            <p>
              <strong>Room Type:</strong> {room.type}
            </p>

            <p>
              <strong>Arrival Date:</strong> {fromdate}
            </p>

            <p>
              <strong>Departure Date:</strong> {todate}
            </p>

            <p>
              <strong>Total Days:</strong> {totaldays}
            </p>

            <p>
              <strong>Rent Per Night:</strong> ₹{room.rent}
            </p>

            <hr />

            <h3 className="booking-total">
              Total Amount: ₹{totalAmount.toLocaleString("en-IN")}
            </h3>

            {!showPayment && (
              <button
                className="proceed-payment-btn"
                onClick={() => setShowPayment(true)}
              >
                Proceed to Demo Payment
              </button>
            )}

            <button
              type="button"
              className="btn btn-outline-secondary w-100 mt-3"
              onClick={() => navigate("/userhome")}
            >
              Back to Rooms
            </button>
          </div>
        </Col>
      </Row>

      {showPayment && (
        <CardDetails
          roomid={room._id}
          fromdate={fromdate}
          todate={todate}
          totalAmount={totalAmount}
          onClose={() => setShowPayment(false)}
        />
      )}
    </Container>
  );
}

export default BookRoom;
