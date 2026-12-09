import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  getMyBookings,
  getRequestErrorMessage,
  type Booking,
} from '../../services/bookingService';
import './UserDashboard.css';

interface UserProfile {
  name: string;
}

interface DashboardStats {
  totalBookings: number;
  pendingBookings: number;
  approvedBookings: number;
}

function formatBookingDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
}

function UserDashboard() {
  const [userName, setUserName] = useState('');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setError('');
        const [profileResponse, statsResponse, myBookings] = await Promise.all([
          api.get<UserProfile>('/users/me'),
          api.get<DashboardStats>('/users/me/dashboard'),
          getMyBookings(),
        ]);
        setUserName(profileResponse.data.name);
        setStats(statsResponse.data);
        setBookings(myBookings);
      } catch (requestError) {
        setError(getRequestErrorMessage(requestError));
      } finally {
        setLoading(false);
      }
    };

    void fetchDashboard();
  }, []);

  return (
    <div className="user-dashboard">
      <section className="dashboard-welcome">
        <div>
          <p className="welcome-label">USER DASHBOARD</p>
          <h1>Welcome back{userName ? `, ${userName}` : ''}! 👋</h1>
          <p>Manage your bookings and find your perfect place with SafeRent.</p>
        </div>
        <div className="welcome-icon">🏠</div>
      </section>

      {error && <p className="dashboard-error" role="alert">{error}</p>}

      <section className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-icon pink-icon">🏠</div>
          <div>
            <h3>Total Bookings</h3>
            <h2>{loading ? '...' : stats?.totalBookings ?? 0}</h2>
            <p>All your booking requests</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple-icon">⏳</div>
          <div>
            <h3>Pending Bookings</h3>
            <h2>{loading ? '...' : stats?.pendingBookings ?? 0}</h2>
            <p>Waiting for owner review</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green-icon">✓</div>
          <div>
            <h3>Approved Bookings</h3>
            <h2>{loading ? '...' : stats?.approvedBookings ?? 0}</h2>
            <p>Approved by the owner</p>
          </div>
        </div>
      </section>

      <section className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-container">
          <Link to="/properties" className="action-card">
            <span>🔍</span>
            <div>
              <h3>Explore Properties</h3>
              <p>Find your perfect rental home.</p>
            </div>
          </Link>
          <Link to="/user/bookings" className="action-card">
            <span>📋</span>
            <div>
              <h3>My Bookings</h3>
              <p>Check your booking status.</p>
            </div>
          </Link>
          <Link to="/user/profile" className="action-card">
            <span>👤</span>
            <div>
              <h3>My Profile</h3>
              <p>View and update your details.</p>
            </div>
          </Link>
        </div>
      </section>

      <section className="recent-bookings">
        <div className="section-heading">
          <h2>Recent Bookings</h2>
          <Link to="/user/bookings">View All →</Link>
        </div>

        <div className="booking-table">
          <div className="booking-row booking-header">
            <span>Property</span>
            <span>Booking Date</span>
            <span>Monthly Rent</span>
            <span>Status</span>
          </div>

          {loading ? (
            <p className="booking-empty">Loading bookings...</p>
          ) : bookings.length ? (
            bookings.slice(0, 5).map((booking) => (
              <div className="booking-row" key={booking.id}>
                <Link to={`/property/${booking.propertyId}`}>{booking.propertyTitle}</Link>
                <span>{formatBookingDate(booking.bookingDate)}</span>
                <span>₹{booking.rent.toLocaleString('en-IN')}</span>
                <span className={`status ${booking.status.toLowerCase()}`}>
                  {booking.status}
                </span>
              </div>
            ))
          ) : (
            <p className="booking-empty">You have no bookings yet. Explore properties to get started.</p>
          )}
        </div>
      </section>
    </div>
  );
}

export default UserDashboard;
