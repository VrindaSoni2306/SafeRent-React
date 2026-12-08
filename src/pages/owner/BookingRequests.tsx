import { useEffect, useState } from 'react';
import api from '../../services/api';
import './BookingRequests.css';

interface Booking {
  id: number;
  propertyId: number;
  propertyTitle: string;
  location: string;
  rent: number;
  bookingDate: string;
  status: string;
  userName: string;
  userEmail: string;
}

function getErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    return response?.data?.message || 'Unable to update booking.';
  }
  return 'Unable to connect to the server.';
}

function BookingRequests() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.get<Booking[]>('/owner/bookings');
      setBookings(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleBooking = async (id: number, newStatus: 'APPROVED' | 'REJECTED') => {
    try {
      setError('');
      setSuccess('');
      const response = await api.put<Booking>(`/owner/bookings/${id}/${newStatus.toLowerCase()}`);
      setBookings((previous) => previous.map((booking) =>
        booking.id === id ? response.data : booking
      ));
      setSuccess(newStatus === 'APPROVED'
        ? 'Booking request approved.'
        : 'Booking request rejected.');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="booking-requests page-container">
      <div className="booking-header">
        <h1>Booking Requests</h1>
        <p>Manage booking requests received for your properties.</p>
      </div>

      {loading && <p className="no-bookings">Loading booking requests...</p>}
      {error && <p className="booking-error">{error}</p>}
      {success && <p className="booking-success">{success}</p>}

      {!loading && (
        <div className="booking-list">
          {bookings.length > 0 ? bookings.map((booking) => (
            <div className="booking-card" key={booking.id}>
              <div className="booking-info">
                <h2>{booking.propertyTitle}</h2>
                <p><strong>Location:</strong> {booking.location}</p>
                <p><strong>User Name:</strong> {booking.userName || 'Unknown user'}</p>
                <p><strong>User Email:</strong> {booking.userEmail || 'Not provided'}</p>
                <p><strong>Booking Date:</strong> {new Date(booking.bookingDate).toLocaleString()}</p>
                <p>
                  <strong>Status:</strong>{' '}
                  <span className={`booking-status ${booking.status.toLowerCase()}`}>
                    {booking.status}
                  </span>
                </p>
              </div>

              {booking.status === 'PENDING' && (
                <div className="booking-actions">
                  <button
                    className="accept-btn"
                    onClick={() => handleBooking(booking.id, 'APPROVED')}
                  >
                    Accept
                  </button>
                  <button
                    className="reject-btn"
                    onClick={() => handleBooking(booking.id, 'REJECTED')}
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          )) : (
            <p className="no-bookings">No booking requests available.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default BookingRequests;