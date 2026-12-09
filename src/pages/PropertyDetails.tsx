import { useEffect, useState } from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import { createBooking, getRequestErrorMessage } from "../services/bookingService";
import type { Property } from "../data/properties";
import "./PropertyDetails.css";

function PropertyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bookingError, setBookingError] = useState(
    (location.state as { bookingError?: string } | null)?.bookingError ?? ""
  );
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await api.get<Property>(`/properties/${id}`);
        setProperty(response.data);
      } catch {
        setError("Property not found or unavailable.");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchProperty();
  }, [id]);

  const handleBooking = async () => {
    if (!property) return;

    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    if (!token) {
      navigate("/login", {
        state: { pendingBookingPropertyId: property.id },
      });
      return;
    }

    if (role !== "USER") {
      setBookingError("Please sign in with a renter account to book this property.");
      return;
    }

    try {
      setBookingLoading(true);
      setBookingError("");
      await createBooking(property.id);
      navigate("/user/bookings", {
        state: { successMessage: "Booking request sent to the property owner." },
      });
    } catch (bookingRequestError) {
      setBookingError(getRequestErrorMessage(bookingRequestError));
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="property-details-page property-details-state">
        Loading property details...
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="property-details-page property-not-found">
        <h2>{error || "Property Not Found"}</h2>
        <button onClick={() => navigate("/properties")}>
          Back to Properties
        </button>
      </div>
    );
  }

  const amenities = property.amenities
    ? property.amenities.split(",").map((item) => item.trim()).filter(Boolean)
    : [];

  return (
    <div className="property-details-page">
      <button
        className="back-button"
        onClick={() => navigate("/properties")}
      >
        ← Back to Properties
      </button>

      <div className="details-image-container">
        <img
          src={
            property.imageUrl ||
            "https://via.placeholder.com/800x450?text=SafeRent+Property"
          }
          alt={property.title}
          onError={(event) => {
            event.currentTarget.src =
              "https://via.placeholder.com/800x450?text=SafeRent+Property";
          }}
        />
      </div>

      <div className="details-content">
        <div className="details-main">
          <h1>{property.title}</h1>
          <p className="details-location">📍 {property.location}</p>
          {property.address && (
            <p className="details-location">{property.address}</p>
          )}

          <div className="details-features">
            <span>🏠 {property.propertyType || "Property"}</span>
            <span>🛏️ {property.rooms ?? 0} Total Rooms</span>
            <span>✅ {property.availableRooms ?? 0} Available</span>
          </div>

          <section className="details-section">
            <h2>About This Property</h2>
            <p>{property.description || "No description provided."}</p>
          </section>

          <section className="details-section">
            <h2>Property Amenities</h2>
            <div className="amenities-list">
              {amenities.length > 0 ? (
                amenities.map((amenity, index) => (
                  <span key={index}>{amenity}</span>
                ))
              ) : (
                <span>No amenities listed</span>
              )}
            </div>
          </section>

          <section className="details-section">
            <h2>Property Owner</h2>
            <p>Name: {property.ownerName}</p>
            <p>Email: {property.ownerEmail}</p>
          </section>
        </div>

        <div className="booking-card">
          <h2>₹{property.rent.toLocaleString("en-IN")}</h2>
          <span>per month</span>
          <hr />
          <p>Interested in renting this property?</p>
          {bookingError && <p className="booking-error" role="alert">{bookingError}</p>}
          <button
            onClick={handleBooking}
            disabled={bookingLoading || property.availableRooms <= 0}
          >
            {bookingLoading
              ? "Sending request..."
              : property.availableRooms <= 0
                ? "No Rooms Available"
                : "Book Now"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default PropertyDetails;