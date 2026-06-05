// Notification Panel Component
// Displays user notifications
// Shows unread count badge
// Allows marking notifications as read

import React, { useState, useEffect } from 'react';
import { getNotifications, markNotificationAsRead } from '../services/api';
import '../styles/Navbar.css';

function NotificationPanel({ userId, isOpen, onClose }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // Load notifications when panel opens
  useEffect(() => {
    if (isOpen) {
      loadNotifications();
    }
  }, [isOpen, userId]);

  // Fetch notifications from API
  const loadNotifications = async () => {
    setLoading(true);
    const result = await getNotifications(userId);
    if (result.success) {
      setNotifications(result.data);
      // Count unread notifications
      const unread = result.data.filter(n => !n.is_read).length;
      setUnreadCount(unread);
    }
    setLoading(false);
  };

  // Mark notification as read when clicked
  const handleNotificationClick = async (notificationId) => {
    const result = await markNotificationAsRead(notificationId);
    if (result.success) {
      // Update local state
      setNotifications(notifications.map(n => 
        n.id === notificationId ? { ...n, is_read: true } : n
      ));
      setUnreadCount(Math.max(0, unreadCount - 1));
    }
  };

  return (
    <div className={`notification-panel ${isOpen ? 'open' : ''}`}>
      <div className="notification-header">
        <h3>Notifications {unreadCount > 0 && <span className="badge">{unreadCount}</span>}</h3>
        <button onClick={onClose} className="close-btn">×</button>
      </div>

      <div className="notification-list">
        {loading ? (
          <p className="notification-empty">Loading...</p>
        ) : notifications.length === 0 ? (
          <p className="notification-empty">No notifications yet</p>
        ) : (
          notifications.map(notification => (
            <div
              key={notification.id}
              className={`notification-item ${!notification.is_read ? 'unread' : ''}`}
              onClick={() => handleNotificationClick(notification.id)}
            >
              <p>{notification.message}</p>
              <small>{new Date(notification.created_at).toLocaleString()}</small>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default NotificationPanel;
