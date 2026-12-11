import { useOutletContext } from "react-router-dom";

import GetRooms from "./GetRooms";

import "../../styles/UserHome.css";

function UserHome() {
  const { user } = useOutletContext();

  return (
    <div className="user-home">
      <section className="user-hero">
        <div className="user-hero-content">
          <h1>Hi, {user.name}</h1>

          <h2>Find Your Perfect Stay</h2>

          <p>Discover comfortable rooms and book your stay with HotelPro.</p>

          <a href="#available-rooms" className="quick-book-btn">
            Book Now
          </a>
        </div>
      </section>

      <GetRooms />
    </div>
  );
}

export default UserHome;
