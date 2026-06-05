// Navbar Component
// Navigation bar displayed at the top of the application
// Shows different navigation items based on user role (student or admin)

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { logoutUser } from '../services/authService';
import '../styles/Navbar.css';

function Navbar({ currentUser, onLogout }) {
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);

  // Handle logout
  const handleLogout = async () => {
    const result = await logoutUser();
    if (result.success) {
      onLogout();
      navigate('/login');
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Brand/Logo */}
        <div className="navbar-brand">
          <Link to={currentUser?.role === 'admin' ? '/admin-dashboard' : '/student-dashboard'}>
            🏫 Campus Companion
          </Link>
        </div>

        {/* Navigation Links */}
        {currentUser && (
          <div className="navbar-content">
            <div className="navbar-links">
              {currentUser.role === 'admin' ? (
                <>
                  <Link to="/admin-dashboard">Dashboard</Link>
                  <Link to="/students">Students</Link>
                  <Link to="/resources">Resources</Link>
                  <Link to="/bookings">Bookings</Link>
                </>
              ) : (
                <>
                  <Link to="/student-dashboard">Dashboard</Link>
                  <Link to="/resources">Resources</Link>
                  <Link to="/my-bookings">My Bookings</Link>
                  <Link to="/profile">Profile</Link>
                </>
              )}
            </div>

            {/* User Info and Logout */}
            <div className="navbar-user">
              <span className="user-name">{currentUser.name}</span>
              <span className="user-role">({currentUser.role})</span>
              <button onClick={handleLogout} className="logout-btn">
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
