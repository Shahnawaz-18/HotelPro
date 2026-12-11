import { useState, useRef } from "react";

import {
  MDBContainer,
  MDBRow,
  MDBCol,
  MDBInput,
  MDBTextArea,
  MDBBtn,
} from "mdb-react-ui-kit";

import { Alert, Spin } from "antd";

import { FaPlusCircle, FaTrash } from "react-icons/fa";

import api from "../../services/api";

import "../../styles/AddRoom.css";

const initialForm = {
  roomNumber: "",
  count: "",
  rent: "",
  type: "",
  description: "",
};

function AddRoom({ onRoomAdded }) {
  const [formData, setFormData] = useState({ ...initialForm });

  const [photos, setPhotos] = useState([""]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const submitting = useRef(false);

  // Handle normal input fields
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Handle photo URLs
  const handlePhotoChange = (index, value) => {
    setPhotos((previous) =>
      previous.map((photo, i) => (i === index ? value : photo)),
    );
  };

  // Add another photo field
  const addPhotoField = () => {
    setPhotos((previous) => [...previous, ""]);
  };

  // Remove photo field
  const removePhotoField = (index) => {
    setPhotos((previous) => previous.filter((_, i) => i !== index));
  };

  // Reset form
  const resetForm = () => {
    setFormData({ ...initialForm });
    setPhotos([""]);
    setError("");
    setSuccess("");
  };

  // Validate image URL or local image path
  const validPhoto = (photo) => {
    if (photo.startsWith("/images/")) {
      return true;
    }

    try {
      const url = new URL(photo);

      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  };

  // Add room to MongoDB
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting.current) {
      return;
    }

    setError("");
    setSuccess("");

    const roomNumber = Number(formData.roomNumber);
    const count = Number(formData.count);
    const rent = Number(formData.rent);

    const cleanedPhotos = photos.map((photo) => photo.trim()).filter(Boolean);

    if (
      !formData.roomNumber ||
      !formData.count ||
      !formData.rent ||
      !formData.type.trim() ||
      !formData.description.trim()
    ) {
      setError("Please fill all required fields.");

      return;
    }

    if (!Number.isInteger(roomNumber) || roomNumber <= 0) {
      setError("Enter a valid room number.");

      return;
    }

    if (!Number.isInteger(count) || count <= 0) {
      setError("Room count must be a positive integer.");

      return;
    }

    if (!Number.isFinite(rent) || rent <= 0) {
      setError("Room rent must be greater than zero.");

      return;
    }

    if (cleanedPhotos.length === 0) {
      setError("Please enter at least one photo URL.");

      return;
    }

    if (cleanedPhotos.some((photo) => !validPhoto(photo))) {
      setError("Enter valid image URLs or /images/ paths.");

      return;
    }

    try {
      submitting.current = true;
      setLoading(true);

      const roomData = {
        roomNumber,
        count,
        rent,

        type: formData.type.trim(),

        photos: cleanedPhotos,

        description: formData.description.trim(),
      };

      const response = await api.post("/addroom", roomData);

      if (response.data.status === true) {
        resetForm();

        setSuccess(response.data.msg || "Room added successfully.");

        window.alert(response.data.msg || "Room added successfully.");

        if (onRoomAdded) {
          onRoomAdded();
        }
      } else {
        setError(response.data.msg || "Unable to add room.");
      }
    } catch (error) {
      setError(
        error.response?.data?.msg ||
          error.response?.data?.message ||
          "Room could not be added. Check All Rooms before retrying.",
      );
    } finally {
      setLoading(false);
      submitting.current = false;
    }
  };

  return (
    <MDBContainer className="add-room-container">
      <div className="add-room-card">
        <h3 className="add-room-title">
          <FaPlusCircle /> Add New Room
        </h3>

        <p className="add-room-subtitle">
          Enter the details of the new hotel room.
        </p>

        {error && (
          <Alert message={error} type="error" showIcon className="mb-4" />
        )}

        {success && (
          <Alert message={success} type="success" showIcon className="mb-4" />
        )}

        <form onSubmit={handleSubmit}>
          <MDBRow className="g-4">
            <MDBCol md={6}>
              <MDBInput
                id="roomNumber"
                label="Room Number"
                type="number"
                name="roomNumber"
                value={formData.roomNumber}
                onChange={handleChange}
                min="1"
                step="1"
                required
                disabled={loading}
              />
            </MDBCol>

            <MDBCol md={6}>
              <MDBInput
                id="roomType"
                label="Room Type"
                type="text"
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </MDBCol>

            <MDBCol md={6}>
              <MDBInput
                id="roomCount"
                label="Room Count"
                type="number"
                name="count"
                value={formData.count}
                onChange={handleChange}
                min="1"
                step="1"
                required
                disabled={loading}
              />
            </MDBCol>

            <MDBCol md={6}>
              <MDBInput
                id="roomRent"
                label="Rent Per Night (₹)"
                type="number"
                name="rent"
                value={formData.rent}
                onChange={handleChange}
                min="1"
                step="0.01"
                required
                disabled={loading}
              />
            </MDBCol>

            <MDBCol size={12}>
              <label className="add-room-label">Room Photo URLs</label>

              {photos.map((photo, index) => (
                <div className="photo-input-row" key={index}>
                  <input
                    type="text"
                    className="form-control"
                    placeholder={`Enter photo URL ${index + 1}`}
                    aria-label={`Room photo ${index + 1}`}
                    value={photo}
                    onChange={(event) =>
                      handlePhotoChange(index, event.target.value)
                    }
                    disabled={loading}
                  />

                  {photos.length > 1 && (
                    <MDBBtn
                      type="button"
                      color="danger"
                      onClick={() => removePhotoField(index)}
                      disabled={loading}
                      aria-label="Remove photo"
                    >
                      <FaTrash />
                    </MDBBtn>
                  )}
                </div>
              ))}

              <MDBBtn
                type="button"
                outline
                color="primary"
                className="mt-2"
                onClick={addPhotoField}
                disabled={loading}
              >
                <FaPlusCircle /> Add More Photos
              </MDBBtn>
            </MDBCol>

            <MDBCol size={12}>
              <div className="add-room-photo-preview">
                {photos
                  .filter((photo) => photo.trim() && validPhoto(photo.trim()))
                  .map((photo, index) => (
                    <img
                      key={index}
                      src={photo.trim()}
                      alt={`Room preview ${index + 1}`}
                      onError={(event) => {
                        const image = event.currentTarget;

                        if (image.dataset.fallback) {
                          return;
                        }

                        image.dataset.fallback = "true";

                        image.src = "/images/hotel1.jpg";
                      }}
                    />
                  ))}
              </div>
            </MDBCol>

            <MDBCol size={12}>
              <MDBTextArea
                id="roomDescription"
                label="Room Description"
                name="description"
                rows={5}
                value={formData.description}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </MDBCol>
          </MDBRow>

          <div className="add-room-actions">
            <MDBBtn
              type="submit"
              color="primary"
              className="add-room-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Spin size="small" /> Adding Room...
                </>
              ) : (
                <>
                  <FaPlusCircle /> Add Room
                </>
              )}
            </MDBBtn>

            <MDBBtn
              type="button"
              outline
              color="secondary"
              onClick={resetForm}
              disabled={loading}
            >
              Reset
            </MDBBtn>
          </div>
        </form>
      </div>
    </MDBContainer>
  );
}

export default AddRoom;
