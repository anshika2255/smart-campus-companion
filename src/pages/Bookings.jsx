// Bookings Management Page
// Admin can view all bookings and approve/reject them
// Students can view their own bookings
// Displays booking details with user and resource information

import React, { useState, useEffect } from 'react';
import { getAllBookings, getMyBookings, updateBookingStatus, getAllResources } from '../services/api';
import '../styles/Bookings.css';

function Bookings({ currentUser }) {
  // State variables for bookings list
  const [bookings, setBookings] = useState([]);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Load bookings on component mount
  useEffect(() => {
    loadBookings();
    loadResources();
  }, [currentUser?.id]);

  // Fetch resources
  const loadResources = async () => {
    const result = await getAllResources();
    if (result.success) {
      setResources(result.data);
    }
  };

  // Fetch bookings based on user role
  const loadBookings = async () => {
    setLoading(true);
    setError('');

    try {
      let result;
      if (currentUser?.role === 'admin') {
        // Admin sees all bookings
        result = await getAllBookings();
      } else {
        // Student sees only their own bookings
        result = await getMyBookings(currentUser?.id);
      }

      if (result.success) {
        setBookings(result.data);
      } else {
        setError('Failed to load bookings: ' + result.error);
      }
    } catch (err) {
      setError('An error occurred');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Filter bookings by status
  const getFilteredBookings = () => {
    if (filterStatus === 'all') {
      return bookings;
    }
    return bookings.filter(booking => booking.status === filterStatus);
  };

  // Get resource name from ID
  const getResourceName = (resourceId) => {
    const resource = resources.find(r => r.id === resourceId);
    return resource?.name || 'Unknown Resource';
  };

  // Get resource location from ID
  const getResourceLocation = (resourceId) => {
    const resource = resources.find(r => r.id === resourceId);
    return resource?.location || 'N/A';
  };

  // Get resource capacity from ID
  const getResourceCapacity = (resourceId) => {
    const resource = resources.find(r => r.id === resourceId);
    return resource?.capacity || 'N/A';
  };

  // Handle booking approval (Admin only)
  const handleApprove = async (bookingId, userId) => {
    if (window.confirm('Approve this booking?')) {
      setLoading(true);
      const result = await updateBookingStatus(bookingId, 'approved', userId);

      if (result.success) {
        loadBookings();
      } else {
        setError('Failed to approve booking: ' + result.error);
      }
      setLoading(false);
    }
  };

  // Handle booking rejection (Admin only)
  const handleReject = async (bookingId, userId) => {
    if (window.confirm('Reject this booking?')) {
      setLoading(true);
      const result = await updateBookingStatus(bookingId, 'rejected', userId);

      if (result.success) {
        loadBookings();
      } else {
        setError('Failed to reject booking: ' + result.error);
      }
      setLoading(false);
    }
  };

  const filteredBookings = getFilteredBookings();

  return (
    <div className="bookings-container">
      <h1>📅 {currentUser?.role === 'admin' ? 'All Bookings' : 'My Bookings'}</h1>

      {error && <div className="error-message">{error}</div>}

      {/* Filter Buttons (Admin only) */}
      {currentUser?.role === 'admin' && (
        <div className="filter-buttons">
          <button
            className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
            onClick={() => setFilterStatus('all')}
          >
            All ({bookings.length})
          </button>
          <button
            className={`filter-btn ${filterStatus === 'pending' ? 'active' : ''}`}
            onClick={() => setFilterStatus('pending')}
          >
            ⏳ Pending ({bookings.filter(b => b.status === 'pending').length})
          </button>
          <button
            className={`filter-btn ${filterStatus === 'approved' ? 'active' : ''}`}
            onClick={() => setFilterStatus('approved')}
          >
            ✅ Approved ({bookings.filter(b => b.status === 'approved').length})
          </button>
          <button
            className={`filter-btn ${filterStatus === 'rejected' ? 'active' : ''}`}
            onClick={() => setFilterStatus('rejected')}
          >
            ❌ Rejected ({bookings.filter(b => b.status === 'rejected').length})
          </button>
        </div>
      )}

      {/* Bookings List */}
      <div className="bookings-list">
        {loading ? (
          <p>Loading bookings...</p>
        ) : filteredBookings.length === 0 ? (
          <p>No bookings found</p>
        ) : (
          filteredBookings.map(booking => (
            <div key={booking.id} className={`booking-card status-${booking.status}`}>
              <div className="booking-header">
                <div className="booking-title">
                  <h3>📚 {getResourceName(booking.resource_id)}</h3>
                  <span className={`status-badge ${booking.status}`}>
                    {booking.status === 'pending' && '⏳ PENDING'}
                    {booking.status === 'approved' && '✅ APPROVED'}
                    {booking.status === 'rejected' && '❌ REJECTED'}
                    {booking.status === 'cancelled' && '🚫 CANCELLED'}
                  </span>
                </div>
              </div>

              <div className="booking-content">
                {/* Student Information (visible to admin) */}
                {currentUser?.role === 'admin' && (
                  <div className="info-section">
                    <h4>👤 Student Details</h4>
                    <p><strong>Name:</strong> {booking.users?.name || 'Student'}</p>
                    <p><strong>Email:</strong> {booking.users?.email || 'N/A'}</p>
                    <p><strong>Booking ID:</strong> {booking.id}</p>
                  </div>
                )}

                {/* Resource Information */}
                <div className="info-section">
                  <h4>📚 Resource Details</h4>
                  <p><strong>Location:</strong> {getResourceLocation(booking.resource_id)}</p>
                  <p><strong>Capacity:</strong> {getResourceCapacity(booking.resource_id)} people</p>
                </div>

                {/* Booking Details */}
                <div className="info-section">
                  <h4>📅 Booking Details</h4>
                  <p>
                    <strong>Date:</strong> {new Date(booking.booking_date).toLocaleDateString('en-IN')}
                  </p>
                  <p>
                    <strong>Time:</strong> {booking.start_time} to {booking.end_time} 
                    <span className="duration"> ({Math.round((new Date(`2000-01-01 ${booking.end_time}`) - new Date(`2000-01-01 ${booking.start_time}`)) / 3600000)} hours)</span>
                  </p>
                  {booking.purpose && <p><strong>Purpose:</strong> {booking.purpose}</p>}
                  <p>
                    <strong>Booked On:</strong> {booking.created_at ? new Date(booking.created_at).toLocaleDateString('en-IN') : 'N/A'}
                  </p>
                </div>
              </div>

              {/* Admin Actions */}
              {currentUser?.role === 'admin' && booking.status === 'pending' && (
                <div className="booking-actions">
                  <button
                    onClick={() => handleApprove(booking.id, booking.user_id)}
                    className="approve-btn"
                    disabled={loading}
                  >
                    ✓ Approve
                  </button>
                  <button
                    onClick={() => handleReject(booking.id, booking.user_id)}
                    className="reject-btn"
                    disabled={loading}
                  >
                    ✕ Reject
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

export default Bookings;
