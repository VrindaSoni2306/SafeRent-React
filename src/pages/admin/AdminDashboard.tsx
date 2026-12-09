
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import type { Property } from "../../data/properties";
import "./AdminDashboard.css";

interface AdminDashboardStats {
  totalUsers: number;
  totalOwners: number;
  totalProperties: number;
  pendingApprovals: number;
}

const AdminDashboard = () => {
  const [dashboardStats, setDashboardStats] = useState<AdminDashboardStats | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      try {
        const [statsResponse, propertiesResponse] = await Promise.all([
          api.get<AdminDashboardStats>("/admin/dashboard"),
          api.get<Property[]>("/admin/properties"),
        ]);
        if (active) {
          setDashboardStats(statsResponse.data);
          setProperties(propertiesResponse.data);
        }
      } catch {
        if (active) {
          setError("Unable to load dashboard data. Please try again later.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const statCards = [
    { icon: "👥", label: "Total Users", value: dashboardStats?.totalUsers },
    { icon: "🏠", label: "Total Owners", value: dashboardStats?.totalOwners },
    { icon: "🏢", label: "Total Properties", value: dashboardStats?.totalProperties },
    { icon: "⏳", label: "Pending Approvals", value: dashboardStats?.pendingApprovals },
  ];

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <h2>SafeRent</h2>
        <Link to="/admin">Dashboard</Link>
        <Link to="/admin/properties">Manage Properties</Link>
        <Link to="/admin/users">Manage Users</Link>
        <Link to="/">Back to Website</Link>
      </aside>

      <main className="admin-content">
        <h1>Admin Dashboard</h1>
        <p>Welcome to SafeRent Admin Panel!</p>

        <div className="stats">
          {statCards.map((item) => (
            <div className="stat-card" key={item.label}>
              <span>{item.icon}</span>
              <div>
                <p>{item.label}</p>
                <h2>{loading ? "..." : item.value}</h2>
              </div>
            </div>
          ))}
        </div>

        {error && <p role="alert">{error}</p>}

        <section className="property-section">
          <h2>Recent Properties</h2>
          <div className="table-scroll">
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
                  <tr><td colSpan={4}>Dashboard data is unavailable.</td></tr>
                ) : properties.length === 0 ? (
                  <tr><td colSpan={4}>No properties have been submitted yet.</td></tr>
                ) : (
                  properties.slice(0, 5).map((property) => (
                    <tr key={property.id}>
                      <td>{property.title}</td>
                      <td>{property.ownerName}</td>
                      <td>{property.location}</td>
                      <td>
                        <span className={`status ${property.status.toLowerCase()}`}>
                          {property.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
};

export default AdminDashboard;
