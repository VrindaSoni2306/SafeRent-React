import { useEffect, useState, type FormEvent, type ChangeEvent } from 'react';
import api from '../../services/api';
import { getRequestErrorMessage } from '../../services/bookingService';
import './MyProfile.css';

interface Profile {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
}

function MyProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get<Profile>('/users/me');
        setProfile(response.data);
      } catch (requestError) {
        setError(getRequestErrorMessage(requestError));
      } finally {
        setLoading(false);
      }
    };

    void fetchProfile();
  }, []);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!profile) return;
    setProfile({ ...profile, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile) return;

    try {
      setSaving(true);
      setError('');
      setSuccess('');
      const response = await api.put<Profile>('/users/me', {
        name: profile.name,
        phone: profile.phone,
      });
      setProfile(response.data);
      setSuccess('Profile updated successfully.');
    } catch (requestError) {
      setError(getRequestErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="my-profile-page"><p>Loading your profile...</p></div>;
  }

  return (
    <div className="my-profile-page">
      <div className="profile-heading">
        <h1>My Profile</h1>
        <p>Manage your personal information.</p>
      </div>

      {error && <p className="profile-message error" role="alert">{error}</p>}
      {success && <p className="profile-message success" role="status">{success}</p>}

      {profile && (
        <div className="profile-container">
          <div className="profile-avatar">
            <div className="avatar-circle">
              {profile.name.charAt(0).toUpperCase()}
            </div>
            <h2>{profile.name}</h2>
            <p>SafeRent {profile.role.toLowerCase()}</p>
          </div>

          <form className="profile-form" onSubmit={handleSubmit}>
            <div className="profile-form-group">
              <label htmlFor="profile-name">Full Name</label>
              <input
                id="profile-name"
                type="text"
                name="name"
                value={profile.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="profile-form-group">
              <label htmlFor="profile-email">Email Address</label>
              <input id="profile-email" type="email" value={profile.email} readOnly />
            </div>

            <div className="profile-form-group">
              <label htmlFor="profile-phone">Phone Number</label>
              <input
                id="profile-phone"
                type="tel"
                name="phone"
                value={profile.phone || ''}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="save-profile-btn" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default MyProfile;
