
import { useState, type FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { signupUser } from "../../services/authService";
import "./Signup.css";

function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("USER");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    setLoading(true);

    try {
      const data = {
        name,
        email,
        phone,
        password,
        confirmPassword,
        role,
      };

      const response = await signupUser(data);

      alert(
        typeof response === "string"
          ? response
          : response.message || "Signup successful!"
      );

      navigate("/login");

    } catch (error: unknown) {
      console.error("Signup error:", error);

      if (axios.isAxiosError(error) && !error.response) {
        alert(
          "Cannot reach the SafeRent API. Check that the backend is running on port 8080."
        );
      } else {
        const responseData = axios.isAxiosError(error)
          ? error.response?.data
          : undefined;
        const message =
          typeof responseData === "string"
            ? responseData
            : typeof responseData === "object" &&
                responseData !== null &&
                "message" in responseData &&
                typeof responseData.message === "string"
              ? responseData.message
              : "Signup failed. Please try again.";

        alert(message);
      }

    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = () => {
    alert("Google Authentication will be integrated later.");
  };

  return (
    <div className="signup-page">
      <div className="signup-container">

        <div className="signup-heading">
          <h1>Create Account</h1>
          <p>Join SafeRent and find your perfect home.</p>
        </div>

        <form onSubmit={handleSignup}>

          <div className="signup-form-group">
            <label>Full Name</label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>

          <div className="signup-form-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="signup-form-group">
            <label>Phone Number</label>
            <input
              type="tel"
              placeholder="Enter your phone number"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              pattern="[0-9]{10}"
              title="Enter a valid 10-digit phone number"
              required
            />
          </div>

          <div className="signup-form-group">
            <label>Register As</label>
            <select
              value={role}
              onChange={(event) => setRole(event.target.value)}
              required
            >
              <option value="USER">User</option>
              <option value="OWNER">Owner</option>
            </select>
          </div>

          <div className="signup-form-group">
            <label>Password</label>

            <div className="signup-password-box">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={6}
                required
              />

              <button
                type="button"
                className="signup-show-password"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          <div className="signup-form-group">
            <label>Confirm Password</label>

            <div className="signup-password-box">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
              />

              <button
                type="button"
                className="signup-show-password"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
              >
                {showConfirmPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="signup-button"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>

        </form>

        <div className="signup-divider">
          <span>OR</span>
        </div>

        <button
          type="button"
          className="signup-google-button"
          onClick={handleGoogleSignup}
        >
          <span className="signup-google-icon">G</span>
          Continue with Google
        </button>

        <p className="signup-login-text">
          Already have an account?
          <Link to="/login"> Login</Link>
        </p>

      </div>
    </div>
  );
}

export default Signup;
