import { useEffect, useState } from 'react';
import api from '../../services/api';
import './MyProperties.css';

interface Property {
  id: number;
  title: string;
  description: string;
  location: string;
  address: string;
  rent: number;
  propertyType: string;
  rooms: number;
  availableRooms: number;
  amenities: string;
  imageUrl: string;
  status: string;
  ownerName: string;
  ownerEmail: string;
}

interface EditForm {
  title: string;
  propertyType: string;
  location: string;
  address: string;
  description: string;
  rent: string;
  rooms: string;
  availableRooms: string;
  amenities: string;
  imageUrl: string;
}

function getErrorMessage(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'response' in error
  ) {
    const response = (error as {
      response?: { data?: { message?: string } }
    }).response;

    return response?.data?.message || 'Something went wrong.';
  }

  return 'Unable to connect to the server.';
}

function MyProperties() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);

  const [editForm, setEditForm] = useState<EditForm>({
    title: '',
    propertyType: '',
    location: '',
    address: '',
    description: '',
    rent: '',
    rooms: '',
    availableRooms: '',
    amenities: '',
    imageUrl: '',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchProperties = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get<Property[]>('/owner/properties');
      setProperties(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const handleEdit = (property: Property) => {
    setEditingProperty(property);

    setEditForm({
      title: property.title,
      propertyType: property.propertyType || '',
      location: property.location || '',
      address: property.address || '',
      description: property.description || '',
      rent: String(property.rent),
      rooms: String(property.rooms),
      availableRooms: String(property.availableRooms),
      amenities: property.amenities || '',
      imageUrl: property.imageUrl || '',
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setEditForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!editingProperty) return;

    const rooms = Number(editForm.rooms);
    const availableRooms = Number(editForm.availableRooms);
    const rent = Number(editForm.rent);

    if (rent <= 0 || rooms <= 0) {
      setError('Rent and total rooms must be greater than zero.');
      return;
    }

    if (availableRooms < 0 || availableRooms > rooms) {
      setError('Available rooms cannot be greater than total rooms.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const requestData = {
        title: editForm.title,
        description: editForm.description,
        location: editForm.location,
        address: editForm.address,
        rent,
        propertyType: editForm.propertyType,
        rooms,
        availableRooms,
        amenities: editForm.amenities,
        imageUrl: editForm.imageUrl,
      };

      const response = await api.put<Property>(
        `/owner/properties/${editingProperty.id}`,
        requestData
      );

      setProperties((previous) =>
        previous.map((property) =>
          property.id === editingProperty.id ? response.data : property
        )
      );

      setEditingProperty(null);
      setSuccess('Property updated successfully.');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this property?'
    );

    if (!confirmed) return;

    try {
      setError('');
      setSuccess('');

      await api.delete(`/owner/properties/${id}`);

      setProperties((previous) =>
        previous.filter((property) => property.id !== id)
      );

      if (editingProperty?.id === id) {
        setEditingProperty(null);
      }

      setSuccess('Property deleted successfully.');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) {
    return (
      <div className="my-properties-container">
        <h1>My Properties</h1>
        <p>Loading your properties...</p>
      </div>
    );
  }

  return (
    <div className="my-properties-container">
      <h1>My Properties</h1>
      <p>Manage all your listed properties here.</p>

      {error && <p className="error-message">{error}</p>}
      {success && <p className="success-message">{success}</p>}

      {editingProperty && (
        <form className="edit-property-form" onSubmit={handleUpdate}>
          <h2>Edit Property</h2>

          <label>Property Title</label>
          <input
            type="text"
            name="title"
            value={editForm.title}
            onChange={handleChange}
            required
          />

          <label>Property Type</label>
          <select
            name="propertyType"
            value={editForm.propertyType}
            onChange={handleChange}
            required
          >
            <option value="">Select property type</option>
            <option value="Apartment">Apartment</option>
            <option value="House">House</option>
            <option value="Room">Room</option>
            <option value="Villa">Villa</option>
            <option value="PG">PG</option>
          </select>

          <label>Location</label>
          <input
            type="text"
            name="location"
            value={editForm.location}
            onChange={handleChange}
            required
          />

          <label>Full Address</label>
          <input
            type="text"
            name="address"
            value={editForm.address}
            onChange={handleChange}
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={editForm.description}
            onChange={(e) => setEditForm((previous) => ({ ...previous, description: e.target.value }))}
            required
          />

          <label>Amenities</label>
          <input
            type="text"
            name="amenities"
            value={editForm.amenities}
            onChange={handleChange}
          />

          <label>Image URL</label>
          <input
            type="url"
            name="imageUrl"
            value={editForm.imageUrl}
            onChange={handleChange}
          />

          <div className="edit-form-buttons">
            <button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>

            <button
              type="button"
              onClick={() => setEditingProperty(null)}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="properties-list">
        {properties.length === 0 ? (
          <p>No properties available. Add your first property.</p>
        ) : (
          properties.map((property) => (
            <div className="property-card" key={property.id}>
              <h2>{property.title}</h2>

              <p>
                <strong>Type:</strong> {property.propertyType}
              </p>

              <p>
                <strong>Location:</strong> {property.location}
              </p>

              <p>
                <strong>Monthly Rent:</strong> ₹{property.rent}
              </p>

              <p>
                <strong>Total Rooms:</strong> {property.rooms}
              </p>

              <p>
                <strong>Available Rooms:</strong> {property.availableRooms}
              </p>

              <span
                className={`status ${property.status.toLowerCase()}`}
              >
                {property.status}
              </span>

              <div className="property-actions">
                <button onClick={() => handleEdit(property)}>
                  Edit
                </button>

                <button onClick={() => handleDelete(property.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default MyProperties;
