
import { useState, type FormEvent } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import axios from "axios";
import { loginUser } from "../../services/authService";
import { createBooking, getRequestErrorMessage } from "../../services/bookingService";
import "./Login.css";

function getLoginErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401) {
      return "Invalid email or password. Passwords are case-sensitive.";
    }

    const data: unknown = error.response?.data;
    if (typeof data === "string" && data) {
      return data;
    }
    if (data && typeof data === "object") {
      if ("detail" in data && typeof data.detail === "string") {
        return data.detail;
      }
      if ("message" in data && typeof data.message === "string") {
        return data.message;
      }
    }
    if (!error.response) {
      return "Unable to connect to the server.";
    }
  }

  return error instanceof Error ? error.message : "Login failed. Please try again.";
}

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("USER");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setLoading(true);

    try {
      const response = await loginUser({
        email,
        password,
        role,
      });

      if (!response.token || !response.role) {
        throw new Error("Invalid login response from server");
      }

      // Save JWT token and role
      localStorage.setItem("token", response.token);
      localStorage.setItem("role", response.role);

      const pendingBookingPropertyId = (
        location.state as { pendingBookingPropertyId?: number } | null
      )?.pendingBookingPropertyId;

      if (response.role === "USER" && pendingBookingPropertyId) {
        try {
          await createBooking(pendingBookingPropertyId);
          navigate("/user/bookings", {
            replace: true,
            state: { successMessage: "Booking request sent to the property owner." },
          });
        } catch (bookingError) {
          navigate(`/property/${pendingBookingPropertyId}`, {
            replace: true,
            state: { bookingError: getRequestErrorMessage(bookingError) },
          });
        }
        return;
      }

      // Navigate according to backend role
      if (response.role === "USER") {
        navigate("/user/dashboard");
      } else if (response.role === "OWNER") {
        navigate("/owner/dashboard");
      } else if (response.role === "ADMIN") {
        navigate("/admin");
      } else {
        alert("Unknown user role");
      }

    } catch (error: unknown) {
      const message = getLoginErrorMessage(error);
      console.error("Login failed:", message);
      alert(message);

    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    alert("Google Authentication will be integrated later.");
  };

  return (
    <div className="login-page">
      <div className="login-container">

        <div className="login-heading">
          <h1>Welcome Back!</h1>
          <p>Login to continue your SafeRent journey.</p>
        </div>

        <form onSubmit={handleLogin}>

          <div className="form-group">
            <label>Email Address</label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>

            <div className="password-box">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />

              <button
                type="button"
                className="eye-button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label>Login As</label>

            <select
              value={role}
              onChange={(event) => setRole(event.target.value)}
              required
            >
              <option value="USER">User</option>
              <option value="OWNER">Owner</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        <div className="divider">
          <span>OR</span>
        </div>

        <button
          type="button"
          className="google-button"
          onClick={handleGoogleLogin}
        >
          <span className="google-icon">G</span>
          Continue with Google
        </button>

        <p className="signup-text">
          Don't have an account?
          <Link to="/signup"> Sign Up</Link>
        </p>

      </div>
    </div>
  );
}

export default Login;
