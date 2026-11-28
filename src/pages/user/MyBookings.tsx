import { useState } from 'react';
import './MyBookings.css';

interface Booking {
id: number;
propertyName: string;
location: string;
rent: number;
bookingDate: string;
status: 'Confirmed' | 'Pending' | 'Cancelled';
}

const initialBookings: Booking[] = [
{
id: 1,
propertyName: 'Sunshine PG',
location: 'Rajpura, Punjab',
rent: 6500,
bookingDate: '20 Nov 2026',
status: 'Confirmed',
},
{
id: 2,
propertyName: 'Royal Residency',
location: 'Chandigarh',
rent: 8500,
bookingDate: '22 Nov 2026',
status: 'Pending',
},
{
id: 3,
propertyName: 'Green Valley Flat',
location: 'Patiala, Punjab',
rent: 10000,
bookingDate: '24 Nov 2026',
status: 'Cancelled',
},
];

function MyBookings() {
const [bookings, setBookings] = useState<Booking[]>(initialBookings);

const confirmed = bookings.filter(
(booking) => booking.status === 'Confirmed'
).length;

const pending = bookings.filter(
(booking) => booking.status === 'Pending'
).length;

const cancelled = bookings.filter(
(booking) => booking.status === 'Cancelled'
).length;

const handleCancelBooking = (id: number) => {
const isConfirmed = window.confirm(
'Are you sure you want to cancel this booking?'
);

if (!isConfirmed) {
  return;
}

setBookings((previousBookings) =>
  previousBookings.map((booking) =>
    booking.id === id
      ? { ...booking, status: 'Cancelled' }
      : booking
  )
);

alert('Your booking has been cancelled successfully!');

};

return (
<div className="my-bookings-page">
<div className="bookings-heading">
<h1>My Bookings</h1>
<p>Manage and track all your property bookings.</p>
</div>

  {/* Booking Statistics */}
  <div className="booking-stats">
    <div className="booking-stat-card">
      <h3>Total Bookings</h3>
      <p>{bookings.length}</p>
    </div>

    <div className="booking-stat-card">
      <h3>Confirmed</h3>
      <p>{confirmed}</p>
    </div>

    <div className="booking-stat-card">
      <h3>Pending</h3>
      <p>{pending}</p>
    </div>

    <div className="booking-stat-card">
      <h3>Cancelled</h3>
      <p>{cancelled}</p>
    </div>
  </div>

  {/* Booking History */}
  <div className="bookings-list">
    <h2>Booking History</h2>

    <div className="booking-list">
      {bookings.map((booking) => (
        <div className="booking-card" key={booking.id}>
          <div className="booking-info">
            <h2>{booking.propertyName}</h2>
            <p>{booking.location}</p>

            <p>
              <strong>Monthly Rent:</strong> ₹{booking.rent}
            </p>

            <p>
              <strong>Booking Date:</strong> {booking.bookingDate}
            </p>
          </div>

          <div className="booking-actions">
            <span
              className={`booking-status ${booking.status.toLowerCase()}`}
            >
              {booking.status}
            </span>

            <button
              className="booking-details-btn"
              onClick={() => alert(`Booking ID: ${booking.id}`)}
            >
              View Details
            </button>

            {booking.status !== 'Cancelled' && (
              <button
                className="cancel-booking-btn"
                onClick={() => handleCancelBooking(booking.id)}
              >
                Cancel Booking
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  </div>
</div>

);
}

export default MyBookings;