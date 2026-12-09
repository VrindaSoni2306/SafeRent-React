import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import type { Property } from "../data/properties";
import PropertyCard from "../components/property-card/PropertyCard";
import "./Properties.css";

function Properties() {
  const navigate = useNavigate();
  const [properties, setProperties] = useState<Property[]>([]);
  const [search, setSearch] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await api.get<Property[]>("/properties");
        setProperties(response.data);
      } catch {
        setError("Unable to load properties. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, []);

  const filteredProperties = properties.filter((property) => {
    const searchText = search.toLowerCase();
    const matchesSearch =
      property.title?.toLowerCase().includes(searchText) ||
      property.location?.toLowerCase().includes(searchText);

    const matchesPrice =
      maxPrice === "" || property.rent <= Number(maxPrice);

    return matchesSearch && matchesPrice;
  });

  return (
    <div className="properties-page">
      <section className="properties-heading">
        <h1>Find Your Perfect Home</h1>
        <p>Explore comfortable and affordable rental properties with SafeRent.</p>
      </section>

      <section className="property-filters">
        <input
          type="text"
          placeholder="Search by property title or location..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          value={maxPrice}
          onChange={(event) => setMaxPrice(event.target.value)}
        >
          <option value="">All Price Ranges</option>
          <option value="15000">Up to ₹15,000</option>
          <option value="20000">Up to ₹20,000</option>
          <option value="30000">Up to ₹30,000</option>
          <option value="50000">Up to ₹50,000</option>
        </select>
      </section>

      <section className="property-listing">
        <div className="listing-title">
          <h2>Available Properties</h2>
          {!loading && !error && (
            <span>{filteredProperties.length} Properties Found</span>
          )}
        </div>

        {loading && <div className="property-state">Loading properties...</div>}
        {error && <div className="property-state property-error">{error}</div>}

        {!loading && !error && (
          <div className="property-grid">
            {filteredProperties.length > 0 ? (
              filteredProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  onViewDetails={(id) => navigate(`/property/${id}`)}
                />
              ))
            ) : (
              <div className="no-properties">
                <h3>No Properties Found</h3>
                <p>Try changing your search or maximum rent filter.</p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default Properties;