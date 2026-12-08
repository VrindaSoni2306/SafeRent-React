
import { useEffect, useState } from "react";
import axios from "axios";
import api from "../../services/api";
import "./ManageProperties.css";

interface AdminProperty {
  id: number;
  title: string;
  ownerName: string;
  location: string;
  status: string;
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 403) {
      return "Access denied. Sign in with an admin account to view properties.";
    }
    if (error.response) {
      return `Unable to load properties (HTTP ${error.response.status}).`;
    }
    return "Unable to connect to the server.";
  }
  return "Unable to load properties.";
}

const ManageProperties = () => {
  const [properties, setProperties] = useState<AdminProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadProperties = async () => {
      try {
        const response = await api.get<AdminProperty[]>("/admin/properties");
        if (active) {
          setProperties(response.data);
        }
      } catch (requestError: unknown) {
        if (active) {
          setError(getErrorMessage(requestError));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadProperties();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="manage-properties">
      <h1>Manage Properties</h1>
      <p>View owner-submitted properties and their approval status.</p>

      <div className="property-table">
        <table>
          <thead>
            <tr>
              <th>Property</th>
              <th>Owner</th>
              <th>Location</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr><td colSpan={4}>Loading properties...</td></tr>
            ) : error ? (
              <tr><td colSpan={4} role="alert">{error}</td></tr>
            ) : properties.length === 0 ? (
              <tr><td colSpan={4}>No properties have been submitted yet.</td></tr>
            ) : (
              properties.map((property) => (
                <tr key={property.id}>
                  <td>{property.title}</td>
                  <td>{property.ownerName}</td>
                  <td>{property.location}</td>
                  <td>
                    <span className={`property-status ${property.status.toLowerCase()}`}>
                      {property.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageProperties;
