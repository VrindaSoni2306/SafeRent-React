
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
      return "The server rejected this request (403). Sign out and sign in again; if it continues, ask an admin to check your account permissions.";
    }
    if (error.response) {
      return `Unable to process the request (HTTP ${error.response.status}).`;
    }
    return "Unable to connect to the server.";
  }
  return "Unable to process the request.";
}

const ManageProperties = () => {
  const [properties, setProperties] = useState<AdminProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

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

  const reviewProperty = async (id: number, decision: "approve" | "reject") => {
    try {
      setUpdatingId(id);
      setActionError("");
      const response = await api.put<AdminProperty>(
        `/admin/properties/${id}/${decision}`
      );
      setProperties((current) =>
        current.map((property) =>
          property.id === id ? response.data : property
        )
      );
    } catch (requestError: unknown) {
      setActionError(getErrorMessage(requestError));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="manage-properties">
      <h1>Manage Properties</h1>
      <p>View owner-submitted properties and their approval status.</p>
      {actionError && <p role="alert">{actionError}</p>}

      <div className="property-table">
        <table>
          <thead>
            <tr>
              <th>Property</th>
              <th>Owner</th>
              <th>Location</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr><td colSpan={5}>Loading properties...</td></tr>
            ) : error ? (
              <tr><td colSpan={5} role="alert">{error}</td></tr>
            ) : properties.length === 0 ? (
              <tr><td colSpan={5}>No properties have been submitted yet.</td></tr>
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
                  <td>
                    {property.status === "PENDING" ? (
                      <div className="property-actions">
                        <button
                          type="button"
                          className="approve-button"
                          disabled={updatingId !== null}
                          onClick={() => void reviewProperty(property.id, "approve")}
                        >
                          {updatingId === property.id ? "Saving..." : "Approve"}
                        </button>
                        <button
                          type="button"
                          className="reject-button"
                          disabled={updatingId !== null}
                          onClick={() => void reviewProperty(property.id, "reject")}
                        >
                          Reject
                        </button>
                      </div>
                    ) : "-"}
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
