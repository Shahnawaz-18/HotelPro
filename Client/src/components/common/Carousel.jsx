import { Carousel as BootstrapCarousel }
    from "react-bootstrap";

import { Link } from "react-router-dom";

import "../../styles/Carousel.css";

import hotel2 from "../../images/hotel2.jpg";
import hotel3 from "../../images/hotel3.jpg";
import hotel4 from "../../images/hotel4.jpg";

function Carousel() {

    return (

        <BootstrapCarousel
            className="hotel-carousel"
            interval={3500}
        >

            <BootstrapCarousel.Item>

                <img
                    className="carousel-image"
                    src={hotel2}
                    alt="HotelPro Hotel"
                />

                <BootstrapCarousel.Caption>

                    <h1>Welcome to HotelPro</h1>

                    <p>
                        Your ultimate hotel management
                        and booking solution.
                    </p>

                    <Link
                        to="/login"
                        className="carousel-btn"
                    >
                        Book Now
                    </Link>

                </BootstrapCarousel.Caption>

            </BootstrapCarousel.Item>

            <BootstrapCarousel.Item>

                <img
                    className="carousel-image"
                    src={hotel3}
                    alt="Comfortable Hotel Room"
                />

                <BootstrapCarousel.Caption>

                    <h1>Comfortable Rooms</h1>

                    <p>
                        Discover comfortable rooms
                        at affordable prices.
                    </p>

                    <Link
                        to="/login"
                        className="carousel-btn"
                    >
                        Book Now
                    </Link>

                </BootstrapCarousel.Caption>

            </BootstrapCarousel.Item>

            <BootstrapCarousel.Item>

                <img
                    className="carousel-image"
                    src={hotel4}
                    alt="Luxury Hotel Suite"
                />

                <BootstrapCarousel.Caption>

                    <h1>Luxury Suites</h1>

                    <p>
                        Experience premium comfort
                        and hospitality.
                    </p>

                    <Link
                        to="/login"
                        className="carousel-btn"
                    >
                        Book Now
                    </Link>

                </BootstrapCarousel.Caption>

            </BootstrapCarousel.Item>

        </BootstrapCarousel>
    );
}

export default Carousel;