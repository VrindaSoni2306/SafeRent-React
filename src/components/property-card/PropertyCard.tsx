import type { Property } from "../../data/properties";
import "./PropertyCard.css";

interface PropertyCardProps {
  property: Property;
  onViewDetails: (id: number) => void;
}

function PropertyCard({ property, onViewDetails }: PropertyCardProps) {
  const fallbackImage = "https://via.placeholder.com/800x450?text=SafeRent+Property";

  return (
    <div className="property-card">
      <img
        src={property.imageUrl || fallbackImage}
        alt={property.title}
        className="property-card-image"
        onError={(event) => {
          event.currentTarget.src = fallbackImage;
        }}
      />

      <div className="property-card-content">
        <h3>{property.title}</h3>

        <p className="property-card-location">
          📍 {property.location}
        </p>

        <div className="property-card-info">
          <span>🏠 {property.propertyType || "Property"}</span>
          <span>🛏️ {property.availableRooms ?? 0} Available</span>
          <span>🚪 {property.rooms ?? 0} Rooms</span>
        </div>

        <div className="property-card-bottom">
          <h3>₹{property.rent.toLocaleString("en-IN")}/month</h3>

          <button onClick={() => onViewDetails(property.id)}>
            View Details
          </button>
        </div>
      </div>
    </div>
  );
}

export default PropertyCard;