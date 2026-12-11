import { Link, useNavigate, useLocation } from "react-router-dom";

import { Navbar as BootstrapNavbar, Nav, Container } from "react-bootstrap";

import { FaHotel, FaSignOutAlt } from "react-icons/fa";

import "../../styles/Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  const token = localStorage.getItem("token");

  const isLoggedIn = Boolean(token && user);

  const isAdmin = isLoggedIn && user.userType === "Admin";

  const isOrdinary = isLoggedIn && user.userType === "Ordinary";

  const homePath = isAdmin ? "/adminhome" : isOrdinary ? "/userhome" : "/";

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/", { replace: true });
  };

  return (
    <BootstrapNavbar
      expand="lg"
      variant="dark"
      className="hotel-navbar"
      collapseOnSelect
    >
      <Container>
        <BootstrapNavbar.Brand as={Link} to={homePath} className="hotel-logo">
          <FaHotel /> HotelPro
        </BootstrapNavbar.Brand>

        <BootstrapNavbar.Toggle aria-controls="hotel-navbar" />

        <BootstrapNavbar.Collapse id="hotel-navbar">
          <Nav className="ms-auto align-items-lg-center">
            {/* Public Navigation */}

            {!isLoggedIn && (
              <>
                <Nav.Link as={Link} to="/" active={location.pathname === "/"}>
                  Home
                </Nav.Link>

                <Nav.Link
                  as={Link}
                  to="/login"
                  active={location.pathname === "/login"}
                >
                  Login
                </Nav.Link>

                <Nav.Link as={Link} to="/signup" className="signup-link">
                  SignUp
                </Nav.Link>
              </>
            )}

            {/* Ordinary User Navigation */}

            {isOrdinary && (
              <>
                <span className="navbar-greeting">Hi, {user.name}</span>

                <Nav.Link
                  as={Link}
                  to="/userhome"
                  active={location.pathname === "/userhome"}
                >
                  Rooms
                </Nav.Link>

                <Nav.Link
                  as={Link}
                  to="/bookinghistory"
                  active={location.pathname === "/bookinghistory"}
                >
                  My Bookings
                </Nav.Link>

                <button type="button" className="logout-btn" onClick={logout}>
                  <FaSignOutAlt /> Logout
                </button>
              </>
            )}

            {/* Admin Navigation */}

            {isAdmin && (
              <>
                <span className="navbar-greeting">Hi, {user.name}</span>

                <Nav.Link
                  as={Link}
                  to="/adminhome"
                  active={location.pathname === "/adminhome"}
                >
                  Dashboard
                </Nav.Link>

                <button type="button" className="logout-btn" onClick={logout}>
                  <FaSignOutAlt /> Logout
                </button>
              </>
            )}
          </Nav>
        </BootstrapNavbar.Collapse>
      </Container>
    </BootstrapNavbar>
  );
}

export default Navbar;
