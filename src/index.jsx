// Main Entry Point
// Renders the React application into the DOM
// This file initializes the React app

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Create root element and render App component
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
