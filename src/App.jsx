// Main App Component
// Root component that handles routing and authentication
// Manages user state and route protection based on user role
// Uses React Router for navigation

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChange } from './services/authService';

// Import Components
import Navbar from './components/Navbar';
import AIChatbot from './components/AIChatbot';

// Import Pages
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import StudentDashboard from './pages/StudentDashboard';
import Students from './pages/Students';
import Resources from './pages/Resources';
import Bookings from './pages/Bookings';
import MyBookings from './pages/MyBookings';
import Profile from './pages/Profile';

// Import Styles
import './styles/App.css';

function App() {
  // State variables for authentication
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check authentication status on component mount
  useEffect(() => {
    const unsubscribe = onAuthStateChange((user) => {
      setCurrentUser(user);
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, []);

  // Handle successful login
  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
  };

  // Handle logout
  const handleLogout = () => {
    setCurrentUser(null);
  };

  // Handle profile update
  const handleProfileUpdate = (updatedUser) => {
    setCurrentUser(updatedUser);
  };

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="loading" style={{ padding: '20px', textAlign: 'center', fontSize: '18px' }}>
        Loading Campus Companion...
      </div>
    );
  }

  // Protected Route Component (SUPER BYPASS & SAFE VERSION)
  // Yeh role mismatch hone par yellow screen dikhane ke bajay directly correct route par bypass karega
  const ProtectedRoute = ({ children, requiredRole }) => {
    // 1. Agar user authenticated hi nahi hai, toh seedhe login screen par pheko
    if (!currentUser) {
      return <Navigate to="/login" replace />;
    }

    // 2. Agar koi special role chahiye par Supabase se abhi sync chal raha hai, toh profile sync display karo
    if (requiredRole && !currentUser.role) {
      return (
        <div className="loading" style={{ padding: '20px', textAlign: 'center' }}>
          Syncing user profile role...
        </div>
      );
    }

    // 3. Agar role database mein hai par current route ke requiredRole se match nahi karta (jaise student admin route par jaye)
    if (requiredRole && currentUser.role !== requiredRole) {
      const fallbackRedirect = currentUser.role === 'admin' ? '/admin-dashboard' : '/student-dashboard';
      return <Navigate to={fallbackRedirect} replace />;
    }

    // Sab clear hai toh dashboard page khol do
    return children;
  };

  return (
    <Router>
      <div className="app">
        {/* Navbar - shown only when user is logged in */}
        {currentUser && <Navbar currentUser={currentUser} onLogout={handleLogout} />}

        {/* Main Content */}
        <main className="main-content">
          <Routes>
            {/* Public Routes - accessible without login */}
            <Route
              path="/login"
              element={
                currentUser ? (
                  <Navigate
                    to={currentUser.role === 'admin' ? '/admin-dashboard' : '/student-dashboard'}
                    replace
                  />
                ) : (
                  <Login onLoginSuccess={handleLoginSuccess} />
                )
              }
            />

            <Route
              path="/register"
              element={
                currentUser ? (
                  <Navigate
                    to={currentUser.role === 'admin' ? '/admin-dashboard' : '/student-dashboard'}
                    replace
                  />
                ) : (
                  <Register />
                )
              }
            />

            {/* Admin Routes - only accessible to admin users */}
            <Route
              path="/admin-dashboard"
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/students"
              element={
                <ProtectedRoute requiredRole="admin">
                  <Students />
                </ProtectedRoute>
              }
            />

            {/* Student Routes - only accessible to student users */}
            <Route
              path="/student-dashboard"
              element={
                <ProtectedRoute requiredRole="student">
                  <StudentDashboard currentUser={currentUser} />
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile"
              element={
                <ProtectedRoute requiredRole="student">
                  <Profile
                    currentUser={currentUser}
                    onProfileUpdate={handleProfileUpdate}
                  />
                </ProtectedRoute>
              }
            />

            <Route
              path="/my-bookings"
              element={
                <ProtectedRoute requiredRole="student">
                  <MyBookings currentUser={currentUser} />
                </ProtectedRoute>
              }
            />

            {/* Shared Routes - accessible to both admin and students */}
            <Route
              path="/resources"
              element={
                <ProtectedRoute>
                  <Resources currentUser={currentUser} />
                </ProtectedRoute>
              }
            />

            <Route
              path="/bookings"
              element={
                <ProtectedRoute>
                  <Bookings currentUser={currentUser} />
                </ProtectedRoute>
              }
            />

            {/* Default Routes */}
            <Route
              path="/"
              element={
                currentUser ? (
                  <Navigate
                    to={currentUser.role === 'admin' ? '/admin-dashboard' : '/student-dashboard'}
                    replace
                  />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />

            {/* Catch-all route for undefined paths */}
            <Route
              path="*"
              element={
                <Navigate
                  to={currentUser ? (currentUser.role === 'admin' ? '/admin-dashboard' : '/student-dashboard') : '/login'}
                  replace
                />
              }
            />
          </Routes>
        </main>

        {/* AI Chatbot - shown only when user is logged in */}
        {currentUser && <AIChatbot />}
      </div>
    </Router>
  );
}

export default App;