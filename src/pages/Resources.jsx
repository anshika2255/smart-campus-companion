// Resources Management Page
// Admin can view, add, edit, delete, and search resources
// Students can view and search available resources
// Displays resources in a list format with details

import React, { useState, useEffect } from 'react';
import {
  getAllResources,
  addResource,
  updateResource,
  deleteResource,
  searchResources,
} from '../services/api';
import '../styles/Resources.css';

function Resources({ currentUser }) {
  // State variables for resources and form
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form data state
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    capacity: '',
    description: '',
    availability: 'available',
  });

  // Load resources on component mount
  useEffect(() => {
    loadResources();
  }, []);

  // Fetch all resources from API
  const loadResources = async () => {
    setLoading(true);
    setError('');
    const result = await getAllResources();
    
    if (result.success) {
      setResources(result.data);
    } else {
      setError('Failed to load resources: ' + result.error);
    }
    setLoading(false);
  };

  // Handle search
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      loadResources();
      return;
    }

    setLoading(true);
    const result = await searchResources(searchQuery);
    
    if (result.success) {
      setResources(result.data);
    } else {
      setError('Search failed: ' + result.error);
    }
    setLoading(false);
  };

  // Handle form input changes
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  // Validate form data
  const validateForm = () => {
    if (!formData.name || !formData.location || !formData.capacity || !formData.description) {
      setError('Please fill in all fields');
      return false;
    }

    if (isNaN(formData.capacity) || formData.capacity <= 0) {
      setError('Capacity must be a positive number');
      return false;
    }

    return true;
  };

  // Handle form submission for add/edit
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      if (editingId) {
        // Update existing resource
        const result = await updateResource(editingId, {
          name: formData.name,
          location: formData.location,
          capacity: parseInt(formData.capacity),
          description: formData.description,
          availability: formData.availability,
        });

        if (result.success) {
          loadResources();
          resetForm();
        } else {
          setError('Failed to update resource: ' + result.error);
        }
      } else {
        // Add new resource
        const result = await addResource(
          formData.name,
          formData.location,
          parseInt(formData.capacity),
          formData.description,
          formData.availability
        );

        if (result.success) {
          loadResources();
          resetForm();
        } else {
          setError('Failed to add resource: ' + result.error);
        }
      }
    } catch (err) {
      setError('An error occurred');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      location: '',
      capacity: '',
      description: '',
      availability: 'available',
    });
    setShowForm(false);
    setEditingId(null);
  };

  // Handle edit button (Admin only)
  const handleEdit = (resource) => {
    setFormData({
      name: resource.name,
      location: resource.location,
      capacity: resource.capacity,
      description: resource.description,
      availability: resource.availability,
    });
    setEditingId(resource.id);
    setShowForm(true);
  };

  // Handle delete button (Admin only)
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this resource?')) {
      setLoading(true);
      const result = await deleteResource(id);
      
      if (result.success) {
        loadResources();
      } else {
        setError('Failed to delete resource: ' + result.error);
      }
      setLoading(false);
    }
  };

  return (
    <div className="resources-container">
      <h1>Resource Management</h1>

      {error && <div className="error-message">{error}</div>}

      {/* Search Section */}
      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          placeholder="Search resources by name or location..."
          value={searchQuery}
        onChange={(e) => {
  setSearchQuery(e.target.value);

  if (e.target.value === '') {
    loadResources();
  }
}}
          className="search-input"
        />
        <button type="submit" className="search-btn">Search</button>
        {searchQuery && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              loadResources();
            }}
            className="clear-btn"
          >
            Clear
          </button>
        )}
      </form>

      {/* Add Resource Button (Admin only) */}
      {currentUser?.role === 'admin' && !showForm && (
        <button onClick={() => setShowForm(true)} className="add-btn">
          + Add New Resource
        </button>
      )}

      {/* Add/Edit Form (Admin only) */}
      {currentUser?.role === 'admin' && showForm && (
        <form onSubmit={handleFormSubmit} className="add-form">
          <h3>{editingId ? 'Edit Resource' : 'Add New Resource'}</h3>

          <div className="form-group">
            <label htmlFor="name">Resource Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleFormChange}
              placeholder="e.g., Computer Lab 1"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="location">Location</label>
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleFormChange}
              placeholder="e.g., CSE Block"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="capacity">Capacity</label>
            <input
              type="number"
              id="capacity"
              name="capacity"
              value={formData.capacity}
              onChange={handleFormChange}
              placeholder="e.g., 50"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleFormChange}
              placeholder="Describe the resource..."
              rows="4"
              required
            ></textarea>
          </div>

          <div className="form-group">
            <label htmlFor="availability">Availability</label>
            <select
              id="availability"
              name="availability"
              value={formData.availability}
              onChange={handleFormChange}
              required
            >
              <option value="available">Available</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </div>

          <div className="form-buttons">
            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Saving...' : editingId ? 'Update Resource' : 'Add Resource'}
            </button>
            <button type="button" onClick={resetForm} className="cancel-btn">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Resources Grid */}
      <div className="resources-grid">
        {loading && !showForm ? (
          <p>Loading resources...</p>
        ) : resources.length === 0 ? (
          <p>No resources found</p>
        ) : (
          resources.map(resource => (
            <div key={resource.id} className="resource-card">
              <h3>{resource.name}</h3>
              <div className="resource-details">
                <p><strong>📍 Location:</strong> {resource.location}</p>
                <p><strong>👥 Capacity:</strong> {resource.capacity} people</p>
                <p><strong>📝 Description:</strong> {resource.description}</p>
                <p>
                  <strong>Status:</strong>
                  <span className={`status ${resource.availability}`}>
                    {resource.availability}
                  </span>
                </p>
              </div>

              {/* Admin Actions */}
              {currentUser?.role === 'admin' && (
                <div className="resource-actions">
                  <button
                    onClick={() => handleEdit(resource)}
                    className="edit-btn"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(resource.id)}
                    className="delete-btn"
                  >
                    Delete
                  </button>
                </div>
              )}

              {/* Student Book Button */}
             {currentUser?.role === 'student' && (
  <button
    className="book-btn"
    onClick={() => window.location.href = '/my-bookings'}
  >
    Book Resource
  </button>
)}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Resources;
