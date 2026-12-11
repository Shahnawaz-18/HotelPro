import { useState } from "react";
import { useOutletContext } from "react-router-dom";

import {
  MDBContainer,
  MDBTabs,
  MDBTabsItem,
  MDBTabsLink,
  MDBTabsContent,
  MDBTabsPane,
} from "mdb-react-ui-kit";

import { FaCalendarCheck, FaBed, FaPlusCircle, FaUsers } from "react-icons/fa";

import AllBookings from "./AllBookings";
import AllRooms from "./AllRooms";
import AddRoom from "./AddRoom";
import AllUsers from "./AllUsers";

import "../../styles/AdminHome.css";

function AdminHome() {
  const { user } = useOutletContext();

  const [activeTab, setActiveTab] = useState("allbookings");

  const handleTabClick = (value) => {
    if (value !== activeTab) {
      setActiveTab(value);
    }
  };

  return (
    <div className="admin-home">
      <section className="admin-banner">
        <h1>Hi, {user.name}</h1>

        <h2>Admin Dashboard</h2>

        <p>Manage rooms, bookings and users with HotelPro.</p>
      </section>

      <MDBContainer fluid className="admin-container">
        <MDBTabs pills justify className="admin-tabs mb-4">
          <MDBTabsItem>
            <MDBTabsLink
              onClick={() => handleTabClick("allbookings")}
              active={activeTab === "allbookings"}
            >
              <FaCalendarCheck />
              All Bookings
            </MDBTabsLink>
          </MDBTabsItem>

          <MDBTabsItem>
            <MDBTabsLink
              onClick={() => handleTabClick("allrooms")}
              active={activeTab === "allrooms"}
            >
              <FaBed />
              All Rooms
            </MDBTabsLink>
          </MDBTabsItem>

          <MDBTabsItem>
            <MDBTabsLink
              onClick={() => handleTabClick("addroom")}
              active={activeTab === "addroom"}
            >
              <FaPlusCircle />
              Add Room
            </MDBTabsLink>
          </MDBTabsItem>

          <MDBTabsItem>
            <MDBTabsLink
              onClick={() => handleTabClick("allusers")}
              active={activeTab === "allusers"}
            >
              <FaUsers />
              All Users
            </MDBTabsLink>
          </MDBTabsItem>
        </MDBTabs>

        <MDBTabsContent>
          <MDBTabsPane open={activeTab === "allbookings"}>
            {activeTab === "allbookings" && <AllBookings />}
          </MDBTabsPane>

          <MDBTabsPane open={activeTab === "allrooms"}>
            {activeTab === "allrooms" && <AllRooms />}
          </MDBTabsPane>

          <MDBTabsPane open={activeTab === "addroom"}>
            {activeTab === "addroom" && (
              <AddRoom onRoomAdded={() => setActiveTab("allrooms")} />
            )}
          </MDBTabsPane>

          <MDBTabsPane open={activeTab === "allusers"}>
            {activeTab === "allusers" && <AllUsers />}
          </MDBTabsPane>
        </MDBTabsContent>
      </MDBContainer>
    </div>
  );
}

export default AdminHome;
