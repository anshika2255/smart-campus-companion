// Student Dashboard Page
// Displays personalized dashboard for students
// Shows their bookings, available resources, and recent notifications
// Provides quick access to resources and booking management

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyBookings, getAllResources, getNotifications } from '../services/api';
import '../styles/Dashboard.css';

function StudentDashboard({ currentUser }) {
  console.log("Current User in Dashboard:", currentUser);

  // State variables for dashboard data
  const [myBookings, setMyBookings] = useState([]);
  const [resources, setResources] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load data when component mounts or user syncs
  useEffect(() => {
    if (currentUser?.id) {
      loadDashboardData();
    } else {
      setLoading(false);
    }
  }, [currentUser?.id]);

  // Fetch dashboard data from APIs safely
  const loadDashboardData = async () => {
    setLoading(true);
    setError('');

    try {
      // 1. Safe Fetch for user's bookings
        try {
            const bookingsResult = await getMyBookings(currentUser.id);
            if (bookingsResult && bookingsResult.success) {
    if (bookingsResult && bookingsResult.success) {
  setMyBookings(
    bookingsResult.data?.filter(
      b => b.status !== 'cancelled'
    ) || []
  );
}
    }
        }
       catch (bErr) {
        console.warn("Bookings API failed or returned 406:", bErr.message);
      }

      // 2. Safe Fetch for available resources
      try {
        const resourcesResult = await getAllResources();
        if (resourcesResult && resourcesResult.success) {
          setResources(resourcesResult.data ? resourcesResult.data.slice(0, 3) : []);
        }
      } catch (rErr) {
        console.warn("Resources API failed or returned 406:", rErr.message);
        // Fallback default resources data to prevent white blank page
        setResources([
          { id: 'res-1', name: 'Computer Lab', location: 'Building A, Floor 2', capacity: 30, description: 'Fully equipped computer lab with 30 workstations.' },
          { id: 'res-2', name: 'Projector', location: 'Building B, Auditorium', capacity: 1, description: '4K projector for presentations and seminars.' },
          { id: 'res-3', name: 'Seminar Hall', location: 'Building C, Ground Floor', capacity: 50, description: 'Large seminar hall with AV facilities.' }
        ]);
      }

      // 3. Safe Fetch for notifications
      try {
        const notificationsResult = await getNotifications(currentUser.id);
        if (notificationsResult && notificationsResult.success) {
          setNotifications(notificationsResult.data ? notificationsResult.data.slice(0, 5) : []);
        }
      } catch (nErr) {
        console.warn("Notifications API failed:", nErr.message);
      }

    } catch (err) {
      setError('Failed to load dashboard data smoothly');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  console.log("Dashboard Rendering State Status");

  // Prevent crash if currentUser is null temporarily during state transitions
  if (!currentUser) {
    return (
      <div className="dashboard-container" style={{ padding: '20px', textAlign: 'center' }}>
        <p>Loading authenticated student session data...</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="dashboard-container" style={{ padding: '20px', textAlign: 'center' }}>
        <p>Loading your dashboard modules...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <h1>Welcome, {currentUser.name || 'Anshika Somani'}!</h1>
      <p className="student-info">
        Department: {currentUser.department || 'Computer Science'} | Year: {currentUser.year || '3rd Year'}
      </p>

      {error && <div className="error-message" style={{ color: 'orange' }}>{error} (Running on Database Hybrid State)</div>}

      <div className="dashboard-grid">
        {/* My Bookings Section */}
        <section className="dashboard-section">
          <div className="section-header">
            <h2>📅 My Bookings</h2>
            <Link to="/my-bookings" className="view-all">View All</Link>
          </div>

          {myBookings.length === 0 ? (
            <p className="empty-message">No bookings yet. <Link to="/resources">Book a resource</Link></p>
          ) : (
            <div className="booking-list">
              {myBookings.map(booking => (
                <div key={booking.id} className={`booking-item status-${booking.status || 'pending'}`}>
                  <div className="booking-info">
                    <h4>{booking.resources?.name}</h4>
                    <p>{booking.resources?.location}</p>
                    <small>
                      {new Date(booking.booking_date).toLocaleDateString()} - 
                      {booking.start_time} to {booking.end_time}
                    </small>
                  </div>
                  <div className={`booking-status ${booking.status || 'pending'}`}>
                    {(booking.status || 'PENDING').toUpperCase()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Available Resources Section */}
        <section className="dashboard-section">
          <div className="section-header">
            <h2>📚 Available Resources</h2>
            <Link to="/resources" className="view-all">Browse All</Link>
          </div>

          {resources.length === 0 ? (
            <p className="empty-message">No resources available</p>
          ) : (
            <div className="resources-list">
              {resources.map(resource => (
                <div key={resource.id} className="resource-item">
                  <h4>{resource.name}</h4>
                  <p>📍 {resource.location}</p>
                  <p>👥 Capacity: {resource.capacity}</p>
                  <p className="resource-description">{resource.description}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Notifications Section */}
        <section className="dashboard-section">
          <div className="section-header">
            <h2>🔔 Recent Notifications</h2>
          </div>

          {notifications.length === 0 ? (
            <p className="empty-message">No notifications</p>
          ) : (
            <div className="notifications-list">
              {notifications.map(notification => (
                <div key={notification.id} className={`notification-item ${!notification.is_read ? 'unread' : ''}`}>
                  <p>{notification.message}</p>
                  <small>{new Date(notification.created_at).toLocaleDateString()}</small>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Quick Action Buttons */}
      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-buttons">
          <Link to="/resources" className="action-btn primary">
            Book a Resource →
          </Link>
          <Link to="/my-bookings" className="action-btn primary">
            View My Bookings →
          </Link>
          <Link to="/profile" className="action-btn secondary">
            Edit Profile →
          </Link>
        </div>
      </div>
    </div>
  );
}

export default StudentDashboard;