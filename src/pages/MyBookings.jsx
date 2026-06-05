// My Bookings Page
// Students can view and manage their own bookings
// Allows creating new bookings and canceling existing ones
// Shows booking status and details

import React, { useState, useEffect } from 'react';
import { getMyBookings, getAllResources, createBooking, cancelBooking } from '../services/api';
import '../styles/Bookings.css';

function MyBookings({ currentUser }) {
  // State variables for bookings and booking form
  const [bookings, setBookings] = useState([]);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showBookingForm, setShowBookingForm] = useState(false);

  // Booking form state
  const [bookingForm, setBookingForm] = useState({
    resourceId: '',
    bookingDate: '',
    startTime: '',
    endTime: '',
    purpose: '',
  });

  // Load bookings and resources on mount
  useEffect(() => {
    loadData();
  }, [currentUser?.id]);

  // Fetch bookings and resources
  const loadData = async () => {
    setLoading(true);
    setError('');

    try {
      const bookingsResult = await getMyBookings(currentUser.id);
      const resourcesResult = await getAllResources();

      if (bookingsResult.success) {
        setBookings(bookingsResult.data);
      }
      if (resourcesResult.success) {
        setResources(resourcesResult.data);
      }
    } catch (err) {
      setError('Failed to load data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Handle form input changes
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setBookingForm(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  // Check for booking conflicts
  const checkBookingConflicts = () => {
    const selectedResource = bookingForm.resourceId;
    const selectedDate = bookingForm.bookingDate;
    const startTime = bookingForm.startTime;
    const endTime = bookingForm.endTime;

    // Find all bookings for this resource on the same date (approved or pending)
    const conflictingBookings = bookings.filter(booking => {
      if (booking.resource_id !== selectedResource) return false;
      if (booking.booking_date !== selectedDate) return false;
      if (booking.status === 'rejected' || booking.status === 'cancelled') return false;

      // Check if times overlap
      return !(endTime <= booking.start_time || startTime >= booking.end_time);
    });

    return conflictingBookings;
  };

  // Validate booking form
  const validateBookingForm = () => {
    if (!bookingForm.resourceId || !bookingForm.bookingDate || !bookingForm.startTime || !bookingForm.endTime) {
      setError('Please fill in all fields');
      return false;
    }

    // Check if booking date is in future
    const bookingDate = new Date(bookingForm.bookingDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (bookingDate < today) {
      setError('Cannot book for past dates');
      return false;
    }

    // Check if end time is after start time
    if (bookingForm.endTime <= bookingForm.startTime) {
      setError('End time must be after start time');
      return false;
    }

    // Check for conflicts
    const conflicts = checkBookingConflicts();
    if (conflicts.length > 0) {
      const conflictDetails = conflicts.map(b => `${b.start_time} - ${b.end_time}`).join(', ');
      setError(`This resource is already booked at this time: ${conflictDetails}`);
      return false;
    }

    return true;
  };

  // Get conflict warnings
  const getConflictWarnings = () => {
    if (!bookingForm.resourceId || !bookingForm.bookingDate || !bookingForm.startTime || !bookingForm.endTime) {
      return null;
    }

    const conflicts = checkBookingConflicts();
    if (conflicts.length > 0) {
      return (
        <div className="conflict-warning">
          ⚠️ <strong>Time Conflict:</strong> This resource is already booked during this time:
          <ul>
            {conflicts.map(booking => (
              <li key={booking.id}>
                {booking.start_time} - {booking.end_time} ({booking.status})
              </li>
            ))}
          </ul>
        </div>
      );
    }
    return null;
  };

  // Handle booking form submission
  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateBookingForm()) {
      return;
    }

    setLoading(true);

    try {
      const result = await createBooking(
        currentUser.id,
        bookingForm.resourceId,
        bookingForm.bookingDate,
        bookingForm.startTime,
        bookingForm.endTime,
        bookingForm.purpose || 'No purpose specified'
      );

      if (result.success) {
        loadData();
        resetBookingForm();
      } else {
        setError('Failed to create booking: ' + result.error);
      }
    } catch (err) {
      setError('An error occurred');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Reset booking form
  const resetBookingForm = () => {
    setBookingForm({
      resourceId: '',
      bookingDate: '',
      startTime: '',
      endTime: '',
      purpose: '',
    });
    setShowBookingForm(false);
  };

  // Handle cancel booking
  const handleCancelBooking = async (bookingId) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      setLoading(true);
      const result = await cancelBooking(bookingId);

      if (result.success) {
        loadData();
      } else {
        setError('Failed to cancel booking: ' + result.error);
      }
      setLoading(false);
    }
  };

  return (
    <div className="bookings-container">
      <h1>My Bookings</h1>

      {error && <div className="error-message">{error}</div>}

      {/* Book Resource Button */}
      {!showBookingForm && (
        <button onClick={() => setShowBookingForm(true)} className="add-btn">
          + Book a Resource
        </button>
      )}

      {/* Booking Form */}
      {showBookingForm && (
        <form onSubmit={handleBookingSubmit} className="add-form booking-form">
          <h3>📋 Book a Resource</h3>

          <div className="form-section">
            <h4>Student Information</h4>
            <div className="info-display">
              <p><strong>Name:</strong> {currentUser?.name}</p>
              <p><strong>Department:</strong> {currentUser?.department}</p>
            </div>
          </div>

          <div className="form-section">
            <h4>Resource Details</h4>
            <div className="form-group">
              <label htmlFor="resourceId">Select Resource</label>
              <select
                id="resourceId"
                name="resourceId"
                value={bookingForm.resourceId}
                onChange={handleFormChange}
                required
              >
                <option value="">-- Choose a resource --</option>
                {resources.map(resource => (
                  <option key={resource.id} value={resource.id}>
                    {resource.name} ({resource.capacity} capacity) - {resource.location}
                  </option>
                ))}
              </select>
            </div>

            {/* Show selected resource details */}
            {bookingForm.resourceId && (
              <div className="resource-details">
                {resources.find(r => r.id === bookingForm.resourceId) && (
                  <>
                    <p><strong>📍 Location:</strong> {resources.find(r => r.id === bookingForm.resourceId).location}</p>
                    <p><strong>👥 Capacity:</strong> {resources.find(r => r.id === bookingForm.resourceId).capacity} people</p>
                    <p><strong>📝 Description:</strong> {resources.find(r => r.id === bookingForm.resourceId).description}</p>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="form-section">
            <h4>Booking Time</h4>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="bookingDate">Date</label>
                <input
                  type="date"
                  id="bookingDate"
                  name="bookingDate"
                  value={bookingForm.bookingDate}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="startTime">Start Time</label>
                <input
                  type="time"
                  id="startTime"
                  name="startTime"
                  value={bookingForm.startTime}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="endTime">End Time</label>
                <input
                  type="time"
                  id="endTime"
                  name="endTime"
                  value={bookingForm.endTime}
                  onChange={handleFormChange}
                  required
                />
              </div>
            </div>

            {/* Show conflict warning if any */}
            {getConflictWarnings()}
          </div>

          <div className="form-section">
            <div className="form-group">
              <label htmlFor="purpose">Purpose of Booking</label>
              <textarea
                id="purpose"
                name="purpose"
                value={bookingForm.purpose}
                onChange={handleFormChange}
                placeholder="E.g., Group project, seminar, study session, presentation..."
                rows="3"
                required
              ></textarea>
            </div>
          </div>

          <div className="form-buttons">
            <button type="submit" className="submit-btn" disabled={loading || checkBookingConflicts().length > 0}>
              {loading ? 'Booking...' : 'Create Booking'}
            </button>
            <button type="button" onClick={resetBookingForm} className="cancel-btn">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* My Bookings List */}
      <div className="bookings-list">
        <h2>📅 Your Bookings</h2>
        {loading && !showBookingForm ? (
          <p>Loading your bookings...</p>
        ) : bookings.length === 0 ? (
          <p>You haven't booked any resources yet. <button onClick={() => setShowBookingForm(true)} className="link-btn">📅 Book now</button></p>
        ) : (
          bookings.map(booking => (
            <div key={booking.id} className={`booking-card status-${booking.status}`}>
              <div className="booking-header">
                <div className="booking-title">
                  <h3>📚 {booking.resource_id ? resources.find(r => r.id === booking.resource_id)?.name : 'Resource'}</h3>
                  <span className={`status-badge ${booking.status}`}>
                    {booking.status === 'pending' && '⏳ PENDING'}
                    {booking.status === 'approved' && '✅ APPROVED'}
                    {booking.status === 'rejected' && '❌ REJECTED'}
                    {booking.status === 'cancelled' && '🚫 CANCELLED'}
                  </span>
                </div>
              </div>

              <div className="booking-content">
                <div className="info-row">
                  <div className="info-section">
                    <h4>📍 Location</h4>
                    <p>{booking.resource_id ? resources.find(r => r.id === booking.resource_id)?.location : 'N/A'}</p>
                  </div>
                  <div className="info-section">
                    <h4>👥 Capacity</h4>
                    <p>{booking.resource_id ? resources.find(r => r.id === booking.resource_id)?.capacity : 'N/A'} people</p>
                  </div>
                </div>

                <div className="info-section">
                  <h4>📅 Booking Date & Time</h4>
                  <p>
                    <strong>Date:</strong> {new Date(booking.booking_date).toLocaleDateString('en-IN')}
                  </p>
                  <p>
                    <strong>Time:</strong> {booking.start_time} to {booking.end_time} 
                    <span className="duration"> ({Math.round((new Date(`2000-01-01 ${booking.end_time}`) - new Date(`2000-01-01 ${booking.start_time}`)) / 3600000)} hours)</span>
                  </p>
                </div>

                {booking.purpose && (
                  <div className="info-section">
                    <h4>📝 Purpose</h4>
                    <p>{booking.purpose}</p>
                  </div>
                )}

                {booking.status === 'rejected' && (
                  <div className="rejection-notice">
                    <p><strong>Your booking was rejected.</strong> You can try booking a different time slot.</p>
                  </div>
                )}

                {booking.status === 'pending' && (
                  <div className="pending-notice">
                    <p><strong>⏳ Awaiting approval</strong> from administrator. You will be notified once reviewed.</p>
                  </div>
                )}
              </div>

              {/* Cancel Button for Pending Bookings */}
              {booking.status === 'pending' && (
                <div className="booking-actions">
                  <button
                    onClick={() => handleCancelBooking(booking.id)}
                    className="reject-btn"
                    disabled={loading}
                  >
                    Cancel Booking
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default MyBookings;
