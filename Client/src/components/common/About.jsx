import { Container, Row, Col } from "react-bootstrap";


import "../../styles/About.css";

import hotel1 from "../../images/hotel1.jpg";

function About() {

    return (
      <section className="about-section" id="about">
        <Container>
          <h2 className="page-title">About HotelPro</h2>

          <Row className="align-items-center">
            <Col md={6}>
              <img
                src={hotel1}
                alt="About HotelPro"
                className="img-fluid rounded"
              />
            </Col>

            <Col md={6}>
              <div className="about-content">
                <h3>Your Ultimate Hotel Management Solution</h3>

                <p>
                  HotelPro is a reliable and intuitive hotel management system
                  designed to simplify hotel operations.
                </p>

                <p>
                  Our platform provides efficient room booking, availability
                  tracking, guest management and secure user authentication.
                </p>

                <p>
                  Customers can browse rooms, make reservations and manage their
                  booking history through a user-friendly interface.
                </p>

                <p>
                  Administrators can manage rooms, monitor bookings and view
                  registered users from a centralized dashboard.
                </p>
              </div>
            </Col>
          </Row>
        </Container>
      </section>
    );
}

export default About;