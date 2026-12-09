
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Header.css';

function Header() {
  const navigate = useNavigate();
  useLocation();
  const role = localStorage.getItem('role');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/');
  };

  return (
    <header className="header">
      <h2 className="logo">SafeRent</h2>

      <nav>
        <Link to="/">Home</Link>
        <Link to="/properties">Properties</Link>
        <Link to="/about">About</Link>
        <Link to="/contact">Contact</Link>
        {role === 'USER' && (
          <>
            <Link to="/user/dashboard">Dashboard</Link>
            <Link to="/user/bookings">My Bookings</Link>
          </>
        )}
        {role === 'OWNER' && (
          <>
            <Link to="/owner/dashboard">Dashboard</Link>
            <Link to="/owner/booking-requests">Booking Requests</Link>
          </>
        )}
        {role === 'ADMIN' ? (
          <Link to="/admin">Admin</Link>
        ) : !role ? (
          <Link to="/login">Login</Link>
        ) : null}
        {role && (
          <button type="button" className="header-logout" onClick={handleLogout}>
            Logout
          </button>
        )}
      </nav>
    </header>
  );
}

export default Header;
