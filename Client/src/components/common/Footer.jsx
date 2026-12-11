import { Container, Row, Col } from "react-bootstrap";

import { Link } from "react-router-dom";

import { FaHotel } from "react-icons/fa";

import "../../styles/Footer.css";

function Footer() {
  return (
    <footer className="hotel-footer">
      <Container>
        <Row>
          <Col md={6}>
            <h3>
              <FaHotel /> HotelPro
            </h3>

            <p>Your ultimate hotel management and booking solution.</p>
          </Col>

          <Col md={6}>
            <h5>Quick Links</h5>

            <div className="footer-links">
              <Link to="/">Home</Link>

              <Link to="/login">Login</Link>

              <Link to="/signup">SignUp</Link>
            </div>
          </Col>
        </Row>

        <hr />

        <p className="copyright">
          © {new Date().getFullYear()} HotelPro. All Rights Reserved.
        </p>
      </Container>
    </footer>
  );
}

export default Footer;
