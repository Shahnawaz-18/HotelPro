import { useEffect, useState } from "react";

import { MDBTable, MDBTableHead, MDBTableBody, MDBBtn } from "mdb-react-ui-kit";

import { Alert, Spin, Tag } from "antd";

import { FaSyncAlt } from "react-icons/fa";

import api from "../../services/api";

import "../../styles/AllUsers.css";

function AllUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/getallusers");

      if (
        response.data.status === false ||
        !Array.isArray(response.data.users)
      ) {
        throw new Error(response.data.msg || "Invalid user response.");
      }

      setUsers(response.data.users);
    } catch (error) {
      setError(
        error.response?.data?.msg || error.message || "Unable to fetch users.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className="admin-users-card">
      <div className="admin-users-heading">
        <h3>All Users</h3>

        <MDBBtn color="primary" onClick={fetchUsers} disabled={loading}>
          <FaSyncAlt /> Refresh
        </MDBBtn>
      </div>

      {error && (
        <Alert message={error} type="error" showIcon className="mb-3" />
      )}

      {loading ? (
        <div className="admin-users-loading">
          <Spin size="large" />
        </div>
      ) : !error && users.length === 0 ? (
        <div className="admin-users-empty">
          <h5>No Users Found</h5>

          <p>Registered users will appear here.</p>
        </div>
      ) : (
        users.length > 0 && (
          <>
            <p className="admin-users-count">Total Users: {users.length}</p>

            <MDBTable
              responsive
              striped
              bordered
              hover
              align="middle"
              className="admin-users-table"
            >
              <MDBTableHead>
                <tr>
                  <th>S.No.</th>
                  <th>User ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>User Type</th>
                </tr>
              </MDBTableHead>

              <MDBTableBody>
                {users.map((user, index) => (
                  <tr key={user._id}>
                    <td>{index + 1}</td>

                    <td>{user._id}</td>

                    <td>{user.name}</td>

                    <td>{user.email}</td>

                    <td>{user.phone}</td>

                    <td>
                      <Tag color={user.userType === "Admin" ? "blue" : "green"}>
                        {user.userType}
                      </Tag>
                    </td>
                  </tr>
                ))}
              </MDBTableBody>
            </MDBTable>
          </>
        )
      )}
    </div>
  );
}

export default AllUsers;
