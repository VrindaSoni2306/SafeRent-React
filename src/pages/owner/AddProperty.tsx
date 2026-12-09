import { useState } from 'react';
import axios from 'axios';
import api from '../../services/api';
import './AddProperty.css';

const initialForm = {
  title: '',
  propertyType: '',
  location: '',
  address: '',
  rent: '',
  rooms: '',
  availableRooms: '',
  amenities: '',
  description: '',
  imageUrl: '',
};

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data;
    if (typeof data === 'string' && data) {
      return data;
    }
    if (typeof data === 'object' && data !== null) {
      if ('message' in data && typeof data.message === 'string') {
        return data.message;
      }
      if ('detail' in data && typeof data.detail === 'string') {
        return data.detail;
      }
      if ('error' in data && typeof data.error === 'string') {
        return data.error;
      }
    }
    return error.response
      ? 'Unable to submit the property. Please check the details and try again.'
      : 'Unable to connect to the server.';
  }
  return error instanceof Error ? error.message : 'Unable to submit the property.';
}

function AddProperty() {
  const [formData, setFormData] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>('success');

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData((previous) => ({ ...previous, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const rent = Number(formData.rent);
    const rooms = Number(formData.rooms);
    const availableRooms = Number(formData.availableRooms);

    if (!formData.title.trim() || !formData.location.trim() || !formData.address.trim()
        || !formData.propertyType || !formData.description.trim()
        || !formData.amenities.trim() || !formData.imageUrl.trim()) {
      setMessageType('error');
      setMessage('Please complete all required fields.');
      return;
    }
    if (rent <= 0) {
      setMessageType('error');
      setMessage('Monthly rent must be greater than zero.');
      return;
    }
    if (rooms <= 0) {
      setMessageType('error');
      setMessage('Total rooms must be at least 1.');
      return;
    }
    if (availableRooms < 0 || availableRooms > rooms) {
      setMessageType('error');
      setMessage('Available rooms cannot exceed total rooms.');
      return;
    }

    try {
      setSubmitting(true);
      setMessage('');
      await api.post('/owner/properties', {
        title: formData.title.trim(),
        propertyType: formData.propertyType,
        location: formData.location.trim(),
        address: formData.address.trim(),
        rent,
        rooms,
        availableRooms,
        amenities: formData.amenities.trim(),
        description: formData.description.trim(),
        imageUrl: formData.imageUrl.trim(),
      });
      setMessageType('success');
      setMessage('Property submitted successfully and is pending admin approval.');
      setFormData(initialForm);
    } catch (error) {
      setMessageType('error');
      setMessage(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="add-property page-container">
      <div className="add-property-header">
        <h1>Add Property</h1>
        <p>Add a new property for admin approval.</p>
      </div>

      <form className="property-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Property Title</label>
          <input type="text" name="title" placeholder="Enter property title" value={formData.title} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>Property Type</label>
          <select name="propertyType" value={formData.propertyType} onChange={handleChange} required>
            <option value="">Select property type</option>
            <option value="PG">PG</option>
            <option value="Flat">Flat</option>
            <option value="Room">Room</option>
            <option value="House">House</option>
            <option value="Apartment">Apartment</option>
            <option value="Villa">Villa</option>
          </select>
        </div>

        <div className="form-group">
          <label>Location</label>
          <input type="text" name="location" placeholder="Enter city/location" value={formData.location} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>Full Address</label>
          <input type="text" name="address" placeholder="Enter complete address" value={formData.address} onChange={handleChange} required />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Monthly Rent</label>
            <input type="number" name="rent" placeholder="Enter monthly rent" value={formData.rent} onChange={handleChange} min="1" required />
          </div>
          <div className="form-group">
            <label>Total Rooms</label>
            <input type="number" name="rooms" placeholder="Total rooms" value={formData.rooms} onChange={handleChange} min="1" required />
          </div>
          <div className="form-group">
            <label>Available Rooms</label>
            <input type="number" name="availableRooms" placeholder="Available rooms" value={formData.availableRooms} onChange={handleChange} min="0" required />
          </div>
        </div>

        <div className="form-group">
          <label>Amenities</label>
          <input type="text" name="amenities" placeholder="WiFi, Parking, AC, Food..." value={formData.amenities} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>Image URL</label>
          <input type="url" name="imageUrl" placeholder="https://example.com/property.jpg" value={formData.imageUrl} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea name="description" placeholder="Enter property description" value={formData.description} onChange={handleChange} required />
        </div>

        {message && (
          <div className={`form-message ${messageType}`} role="status">
            {message}
          </div>
        )}

        <button type="submit" className="submit-button" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Submit Property'}
        </button>
      </form>
    </div>
  );
}

export default AddProperty;