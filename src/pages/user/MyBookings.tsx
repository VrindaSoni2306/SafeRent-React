import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  cancelBooking,
  getMyBookings,
  getRequestErrorMessage,
  type Booking,
} from '../../services/bookingService';
import './MyBookings.css';

function formatBookingDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function MyBookings() {
  const location = useLocation();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(
    (location.state as { successMessage?: string } | null)?.successMessage ?? ''
  );
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setError('');
        setBookings(await getMyBookings());
      } catch (requestError) {
        setError(getRequestErrorMessage(requestError));
      } finally {
        setLoading(false);
      }
    };

    void fetchBookings();
  }, []);

  const pending = bookings.filter((booking) => booking.status === 'PENDING').length;
  const approved = bookings.filter((booking) => booking.status === 'APPROVED').length;
  const cancelled = bookings.filter((booking) => booking.status === 'CANCELLED').length;

  const handleCancelBooking = async (id: number) => {
    if (!window.confirm('Are you sure you want to cancel this booking request?')) return;

    try {
      setCancellingId(id);
      setError('');
      setSuccess('');
      const updatedBooking = await cancelBooking(id);
      setBookings((previous) =>
        previous.map((booking) => booking.id === id ? updatedBooking : booking)
      );
      setSuccess('Your booking request has been cancelled.');
    } catch (requestError) {
      setError(getRequestErrorMessage(requestError));
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="my-bookings-page">
      <div className="bookings-heading">
        <h1>My Bookings</h1>
        <p>Manage and track all your property booking requests.</p>
      </div>

      {error && <p className="booking-page-error" role="alert">{error}</p>}
      {success && <p className="booking-page-success" role="status">{success}</p>}

      <div className="booking-stats">
        <div className="booking-stat-card">
          <h3>Total Bookings</h3>
          <p>{loading ? '...' : bookings.length}</p>
        </div>
        <div className="booking-stat-card">
          <h3>Approved</h3>
          <p>{loading ? '...' : approved}</p>
        </div>
        <div className="booking-stat-card">
          <h3>Pending</h3>
          <p>{loading ? '...' : pending}</p>
        </div>
        <div className="booking-stat-card">
          <h3>Cancelled</h3>
          <p>{loading ? '...' : cancelled}</p>
        </div>
      </div>

      <div className="bookings-list">
        <h2>Booking History</h2>
        {loading ? (
          <p className="booking-empty">Loading your bookings...</p>
        ) : bookings.length === 0 ? (
          <div className="booking-empty">
            <p>You have no bookings yet.</p>
            <Link to="/properties">Explore available properties</Link>
          </div>
        ) : (
          <div className="booking-list">
            {bookings.map((booking) => (
              <div className="booking-card" key={booking.id}>
                <div className="booking-info">
                  <h2>{booking.propertyTitle}</h2>
                  <p>{booking.location}</p>
                  <p><strong>Monthly Rent:</strong> ₹{booking.rent.toLocaleString('en-IN')}</p>
                  <p><strong>Request Date:</strong> {formatBookingDate(booking.bookingDate)}</p>
                </div>

                <div className="booking-actions">
                  <span className={`booking-status ${booking.status.toLowerCase()}`}>
                    {booking.status}
                  </span>
                  <Link className="booking-details-btn" to={`/property/${booking.propertyId}`}>
                    View Property
                  </Link>
                  {booking.status === 'PENDING' && (
                    <button
                      className="cancel-booking-btn"
                      onClick={() => handleCancelBooking(booking.id)}
                      disabled={cancellingId === booking.id}
                    >
                      {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Request'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyBookings;
