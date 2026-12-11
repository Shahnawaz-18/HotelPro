import { useState, useRef } from "react";

import { useNavigate } from "react-router-dom";

import { Modal, Form, Button } from "react-bootstrap";

import { Alert, Spin } from "antd";

import { FaCreditCard } from "react-icons/fa";

import api from "../../services/api";

import "../../styles/CardDetails.css";

function CardDetails({ roomid, fromdate, todate, totalAmount, onClose }) {
  const navigate = useNavigate();

  const submitting = useRef(false);

  const requestIdRef = useRef(null);

  if (requestIdRef.current === null) {
    requestIdRef.current = crypto.randomUUID();
  }
  
  const [cardDetails, setCardDetails] = useState({
    cardholdername: "",
    cardnumber: "",
    expmonthyear: "",
    cvvcode: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setCardDetails((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Fill dummy card details
  const fillDemoCard = () => {
    setCardDetails({
      cardholdername: "Test Customer",
      cardnumber: "4242424242424242",
      expmonthyear: "12/30",
      cvvcode: "123",
    });

    setError("");
  };

  // Confirm booking
  const handlePayment = async (event) => {
    event.preventDefault();

    if (submitting.current) {
      return;
    }

    setError("");

    const { cardholdername, cardnumber, expmonthyear, cvvcode } = cardDetails;

    const normalizedCardNumber = cardnumber.replace(/\s/g, "");

    if (!cardholdername.trim() || !cardnumber || !expmonthyear || !cvvcode) {
      setError("All payment fields are required.");

      return;
    }

    // Accept only dummy payment information
    if (normalizedCardNumber !== "4242424242424242") {
      setError("Please use the provided demo card number.");

      return;
    }

    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expmonthyear)) {
      setError("Enter expiry date in MM/YY format.");

      return;
    }

    if (cvvcode !== "123") {
      setError("Please use the demo CVV: 123.");

      return;
    }

    try {
      submitting.current = true;

      setLoading(true);

      const bookingData = {
        roomid,
        fromdate,
        todate,

        requestId: requestIdRef.current,

        cardDetails: {
          cardholdername: cardholdername.trim(),
          cardnumber: normalizedCardNumber,
          expmonthyear,
          cvvcode,
        },
      };

      const response = await api.post("/bookroom", bookingData);

      if (response.data.status && response.data.booking?._id) {
        const bookingId = response.data.booking._id;

        navigate(`/bookingstatus/${bookingId}`, { replace: true });
      } else {
        setError(response.data.msg || "Booking failed.");
      }
    } catch (error) {
      if (!error.response) {
        setError(
          "Booking result could not be confirmed. Close this form and check My Bookings before retrying.",
        );
      } else {
        setError(error.response?.data?.msg || "Unable to complete booking.");
      }
    } finally {
      setLoading(false);
      submitting.current = false;
    }
  };

  return (
    <Modal
      show={true}
      onHide={loading ? undefined : onClose}
      centered
      backdrop="static"
      keyboard={!loading}
      className="payment-modal"
    >
      <Modal.Header closeButton={!loading}>
        <Modal.Title>
          <FaCreditCard /> Card Details
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Alert
          message="Demo Payment Only"
          description="Do not enter real bank card information. No money will be deducted."
          type="info"
          showIcon
          className="mb-3"
        />

        {error && (
          <Alert message={error} type="error" showIcon className="mb-3" />
        )}

        <Button
          variant="outline-primary"
          className="w-100 mb-3"
          onClick={fillDemoCard}
          disabled={loading}
        >
          Fill Demo Card Details
        </Button>

        <Form onSubmit={handlePayment}>
          <Form.Group className="mb-3">
            <Form.Label>Cardholder Name</Form.Label>

            <Form.Control
              type="text"
              name="cardholdername"
              placeholder="Enter demo cardholder name"
              value={cardDetails.cardholdername}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Card Number</Form.Label>

            <Form.Control
              type="text"
              inputMode="numeric"
              name="cardnumber"
              placeholder="4242 4242 4242 4242"
              value={cardDetails.cardnumber}
              onChange={handleChange}
              maxLength={19}
              autoComplete="off"
              disabled={loading}
              required
            />
          </Form.Group>

          <div className="payment-fields">
            <Form.Group className="mb-3">
              <Form.Label>Expiry Date</Form.Label>

              <Form.Control
                type="text"
                name="expmonthyear"
                placeholder="MM/YY"
                value={cardDetails.expmonthyear}
                onChange={handleChange}
                maxLength={5}
                autoComplete="off"
                disabled={loading}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>CVV</Form.Label>

              <Form.Control
                type="password"
                inputMode="numeric"
                name="cvvcode"
                placeholder="123"
                value={cardDetails.cvvcode}
                onChange={handleChange}
                maxLength={3}
                autoComplete="off"
                disabled={loading}
                required
              />
            </Form.Group>
          </div>

          <div className="payment-amount">
            Total Amount: ₹{totalAmount.toLocaleString("en-IN")}
          </div>

          <button
            type="submit"
            className="confirm-payment-btn"
            disabled={loading}
          >
            {loading ? (
              <>
                <Spin size="small" /> Processing...
              </>
            ) : (
              `Pay ₹${totalAmount} (Demo)`
            )}
          </button>
        </Form>
      </Modal.Body>
    </Modal>
  );
}

export default CardDetails;
