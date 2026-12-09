import { useEffect, useState } from 'react';
import api from '../../services/api';
import './OwnerDashboard.css';
import { useNavigate } from 'react-router-dom';

interface OwnerStats {
  totalProperties: number;
  approvedProperties: number;
  pendingProperties: number;
}

interface Booking {
  id: number;
}

function getErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    return response?.data?.message || 'Unable to load dashboard data.';
  }
  return 'Unable to connect to the server.';
}

function OwnerDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<OwnerStats | null>(null);
  const [bookingCount, setBookingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError('');
        const statsResponse = await api.get<OwnerStats>('/owner/stats');
        const bookingsResponse = await api.get<Booking[]>('/owner/bookings');
        setStats(statsResponse.data);
        setBookingCount(bookingsResponse.data.length);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  return (
    <div className="owner-dashboard page-container">
      <div className="owner-header">
        <div>
          <h1>Owner Dashboard</h1>
          <p>Welcome back! Manage your properties and booking requests.</p>
        </div>
      </div>

      {error && <p className="owner-error">{error}</p>}

      <div className="owner-stats">
        <div className="owner-stat-card">
          <h3>Total Properties</h3>
          <p>{loading ? '...' : stats?.totalProperties ?? 0}</p>
        </div>

        <div className="owner-stat-card">
          <h3>Approved Properties</h3>
          <p>{loading ? '...' : stats?.approvedProperties ?? 0}</p>
        </div>

        <div className="owner-stat-card">
          <h3>Pending Properties</h3>
          <p>{loading ? '...' : stats?.pendingProperties ?? 0}</p>
        </div>

        <div className="owner-stat-card">
          <h3>Booking Requests</h3>
          <p>{loading ? '...' : bookingCount}</p>
        </div>
      </div>

      <div className="owner-actions">
        <h2>Quick Actions</h2>

        <div className="action-buttons">
          <button onClick={() => navigate('/owner/add-property')}>Add Property</button>
          <button onClick={() => navigate('/owner/my-properties')}>My Properties</button>
          <button onClick={() => navigate('/owner/booking-requests')}>Booking Requests</button>
        </div>
      </div>
    </div>
  );
}

export default OwnerDashboard;