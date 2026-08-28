// AI Service
// Handles communication with the AI Assistant backend
// All API calls are made to a secure server-side endpoint

import { supabase } from '../supabaseClient';

/**
 * Send a message to the AI Assistant
 * @param {string} message - The user's message
 * @returns {Promise<string>} - The AI response
 */
export const sendMessage = async (message) => {
  try {
    // Get the current user's session token for authentication
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError || !session) {
      throw new Error('User not authenticated. Please login first.');
    }

    // Call the Supabase Edge Function (backend AI endpoint)
    const apiUrl = import.meta.env.VITE_SUPABASE_URL;
    const functionPath = '/functions/v1/ai-assistant';
    
    const response = await fetch(`${apiUrl}${functionPath}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({
        message: message,
        userId: session.user.id,
      }),
    });

    if (!response.ok) {
      // Handle different HTTP error codes
      if (response.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      } else if (response.status === 500) {
        throw new Error('Server error. Please try again later.');
      } else {
        throw new Error(`Request failed with status ${response.status}`);
      }
    }

    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error);
    }

    return data.response || 'Sorry, I did not understand that.';
  } catch (error) {
    console.error('AI Service Error:', error);
    throw error;
  }
};

/**
 * Get suggested prompts for the user
 * Helps guide users on what they can ask
 * @returns {Promise<Array>} - Array of suggested prompts
 */
export const getSuggestedPrompts = () => {
  return [
    'How do I book a resource?',
    'What resources are available?',
    'How can I check my bookings?',
    'How can I cancel a booking?',
    'What does pending/approved/rejected mean?',
    'How do I update my profile?',
    'Where can I see notifications?',
    'How does Campus Companion work?',
  ];
};

/**
 * Validate if a message is appropriate before sending
 * @param {string} message - The message to validate
 * @returns {Object} - Validation result with isValid and error message
 */
export const validateMessage = (message) => {
  if (!message || message.trim().length === 0) {
    return { isValid: false, error: 'Message cannot be empty' };
  }

  if (message.length > 1000) {
    return { isValid: false, error: 'Message is too long (max 1000 characters)' };
  }

  return { isValid: true };
};
