// Profile Page
// Students can view and edit their own profile information
// Shows personal details and allows updates to name, email, etc.

import React, { useState, useEffect } from 'react';
import { updateStudent } from '../services/api';
import '../styles/Profile.css';

function Profile({ currentUser, onProfileUpdate }) {
  // State variables for profile form
  const [formData, setFormData] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    department: currentUser?.department || '',
    year: currentUser?.year || '',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Update form data when currentUser changes
  useEffect(() => {
    if (currentUser) {
      setFormData({
        name: currentUser.name || '',
        email: currentUser.email || '',
        department: currentUser.department || '',
        year: currentUser.year || '',
      });
    }
  }, [currentUser]);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  // Validate form data
  const validateForm = () => {
    if (!formData.name || !formData.email || !formData.department || !formData.year) {
      setError('Please fill in all fields');
      return false;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }

    return true;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const result = await updateStudent(currentUser.id, {
        name: formData.name,
        email: formData.email,
        department: formData.department,
        year: parseInt(formData.year),
      });

      if (result.success) {
        setSuccess('Profile updated successfully!');
        setIsEditing(false);
        // Update parent component with new user data
        if (onProfileUpdate) {
          onProfileUpdate(result.data[0]);
        }
      } else {
        setError('Failed to update profile: ' + result.error);
      }
    } catch (err) {
      setError('An error occurred while updating profile');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Cancel editing
  const handleCancel = () => {
    setFormData({
      name: currentUser?.name || '',
      email: currentUser?.email || '',
      department: currentUser?.department || '',
      year: currentUser?.year || '',
    });
    setIsEditing(false);
    setError('');
    setSuccess('');
  };

  return (
    <div className="profile-container">
      <h1>My Profile</h1>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="profile-card">
        {!isEditing ? (
          // View Mode
          <div className="profile-view">
            <div className="profile-info">
              <div className="info-item">
                <label>Full Name</label>
                <p>{formData.name}</p>
              </div>

              <div className="info-item">
                <label>Email</label>
                <p>{formData.email}</p>
              </div>

              <div className="info-item">
                <label>Department</label>
                <p>{formData.department}</p>
              </div>

              <div className="info-item">
                <label>Year</label>
                <p>{formData.year}</p>
              </div>

              <div className="info-item">
                <label>Role</label>
                <p>{currentUser?.role === 'admin' ? 'Administrator' : 'Student'}</p>
              </div>

              {currentUser?.created_at && (
                <div className="info-item">
                  <label>Member Since</label>
                  <p>{new Date(currentUser.created_at).toLocaleDateString()}</p>
                </div>
              )}
            </div>

            <button onClick={() => setIsEditing(true)} className="edit-btn">
              ✎ Edit Profile
            </button>
          </div>
        ) : (
          // Edit Mode
          <form onSubmit={handleSubmit} className="profile-form">
            <h3>Edit Profile</h3>

            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="department">Department</label>
              <select
                id="department"
                name="department"
                value={formData.department}
                onChange={handleChange}
                required
              >
                <option value="">Select Department</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Information Technology">Information Technology</option>
                <option value="Electronics Engineering">Electronics Engineering</option>
                <option value="Mechanical Engineering">Mechanical Engineering</option>
                <option value="Civil Engineering">Civil Engineering</option>
                <option value="Electrical Engineering">Electrical Engineering</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="year">Year</label>
              <select
                id="year"
                name="year"
                value={formData.year}
                onChange={handleChange}
                required
              >
                <option value="">Select Year</option>
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
              </select>
            </div>

            <div className="form-buttons">
              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
              <button type="button" onClick={handleCancel} className="cancel-btn">
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default Profile;
