// Admin Dashboard Page
// Displays dashboard analytics and summary information for admin users
// Shows total counts of students, resources, bookings and their statuses
// Uses useEffect to load analytics data when component mounts

import React, { useState, useEffect } from 'react';
import { getAdminAnalytics } from '../services/api';
import '../styles/Dashboard.css';

function AdminDashboard() {
  // State variables for analytics data
  const [analytics, setAnalytics] = useState({
    totalStudents: 0,
    totalResources: 0,
    totalBookings: 0,
    pendingBookings: 0,
    approvedBookings: 0,
    rejectedBookings: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load analytics when component mounts
  useEffect(() => {
    loadAnalytics();
  }, []);

  // Fetch analytics from API
  const loadAnalytics = async () => {
    setLoading(true);
    setError('');
    const result = await getAdminAnalytics();
    
    if (result.success) {
      setAnalytics(result.data);
    } else {
      setError('Failed to load analytics: ' + result.error);
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="dashboard-container"><p>Loading analytics...</p></div>;
  }

  return (
    <div className="dashboard-container">
      <h1>Admin Dashboard</h1>
      
      {error && <div className="error-message">{error}</div>}

      <div className="analytics-grid">
        {/* Total Students Card */}
        <div className="analytics-card">
          <div className="card-header">
            <h3>👥 Total Students</h3>
          </div>
          <div className="card-value">{analytics.totalStudents}</div>
          <p className="card-description">Registered student accounts</p>
        </div>

        {/* Total Resources Card */}
        <div className="analytics-card">
          <div className="card-header">
            <h3>📚 Total Resources</h3>
          </div>
          <div className="card-value">{analytics.totalResources}</div>
          <p className="card-description">Available facilities</p>
        </div>

        {/* Total Bookings Card */}
        <div className="analytics-card">
          <div className="card-header">
            <h3>📅 Total Bookings</h3>
          </div>
          <div className="card-value">{analytics.totalBookings}</div>
          <p className="card-description">All booking requests</p>
        </div>

        {/* Pending Bookings Card */}
        <div className="analytics-card pending">
          <div className="card-header">
            <h3>⏳ Pending</h3>
          </div>
          <div className="card-value">{analytics.pendingBookings}</div>
          <p className="card-description">Awaiting approval</p>
        </div>

        {/* Approved Bookings Card */}
        <div className="analytics-card approved">
          <div className="card-header">
            <h3>✅ Approved</h3>
          </div>
          <div className="card-value">{analytics.approvedBookings}</div>
          <p className="card-description">Approved requests</p>
        </div>

        {/* Rejected Bookings Card */}
        <div className="analytics-card rejected">
          <div className="card-header">
            <h3>❌ Rejected</h3>
          </div>
          <div className="card-value">{analytics.rejectedBookings}</div>
          <p className="card-description">Rejected requests</p>
        </div>
      </div>

      {/* Quick Actions Section */}
      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="action-buttons">
          <a href="/students" className="action-btn primary">
            Manage Students →
          </a>
          <a href="/resources" className="action-btn primary">
            Manage Resources →
          </a>
          <a href="/bookings" className="action-btn primary">
            Review Bookings →
          </a>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
