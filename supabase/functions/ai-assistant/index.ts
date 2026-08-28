// Supabase Edge Function: AI Assistant
// Handles AI chat requests from the frontend
// Integrates with OpenAI API (secure backend call)
// All API keys are stored server-side only

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.31.0";

// CORS headers for frontend requests
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Handle CORS preflight requests
const handleCors = () => {
  return new Response("ok", { headers: corsHeaders });
};

// Initialize Supabase client
const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const openaiApiKey = Deno.env.get("OPENAI_API_KEY") || "";

const supabase = createClient(supabaseUrl, supabaseServiceKey);

/**
 * Campus Companion AI Assistant
 * Provides helpful information about the Campus Companion system
 * Uses a combination of knowledge base and AI to answer questions
 */
async function handleAIRequest(req) {
  try {
    // Parse request body
    const { message, userId } = await req.json();

    if (!message || typeof message !== "string") {
      return new Response(
        JSON.stringify({ error: "Invalid message format" }),
        { status: 400, headers: corsHeaders }
      );
    }

    if (!userId) {
      return new Response(
        JSON.stringify({ error: "User ID is required" }),
        { status: 400, headers: corsHeaders }
      );
    }

    // Verify user is authenticated (optional - Supabase auth already checked on frontend)
    const { data: user, error: userError } = await supabase
      .from("users")
      .select("id, name, role")
      .eq("id", userId)
      .single();

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: "User not found" }),
        { status: 401, headers: corsHeaders }
      );
    }

    // Call OpenAI API with system prompt for Campus Companion assistance
    const openaiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content: `You are Campus Assistant, a helpful AI assistant for the Campus Companion system. 
            Campus Companion is a campus resource booking system where:
            - Students can browse resources (labs, classrooms, seminar halls, discussion rooms)
            - Students can create booking requests for resources
            - Students can view their booking status (pending, approved, rejected)
            - Administrators manage resources and approve/reject bookings
            - Users receive notifications for booking updates
            
            Help users understand how to use the system, answer questions about features, and provide guidance.
            Be friendly, concise, and helpful. If asked about something unrelated to Campus Companion, politely redirect.
            User role: ${user.role}`,
          },
          {
            role: "user",
            content: message,
          },
        ],
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!openaiResponse.ok) {
      const errorData = await openaiResponse.json();
      console.error("OpenAI API error:", errorData);
      
      // Provide fallback response if OpenAI fails
      return new Response(
        JSON.stringify({
          response: getKnowledgeBaseResponse(message, user.role),
        }),
        { status: 200, headers: corsHeaders }
      );
    }

    const openaiData = await openaiResponse.json();
    const aiResponse =
      openaiData.choices?.[0]?.message?.content ||
      "Sorry, I couldn't generate a response. Please try again.";

    // Store conversation in logs (optional)
    try {
      await supabase.from("ai_chat_logs").insert([
        {
          user_id: userId,
          user_message: message,
          ai_response: aiResponse,
          user_role: user.role,
        },
      ]);
    } catch (logError) {
      console.error("Failed to log conversation:", logError);
      // Continue even if logging fails
    }

    return new Response(JSON.stringify({ response: aiResponse }), {
      status: 200,
      headers: corsHeaders,
    });
  } catch (error) {
    console.error("Error in AI handler:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: corsHeaders }
    );
  }
}

/**
 * Knowledge base responses - fallback if OpenAI API fails
 * Provides instant answers to common questions
 */
function getKnowledgeBaseResponse(message, userRole) {
  const lowerMessage = message.toLowerCase();

  // Booking-related questions
  if (lowerMessage.includes("book") || lowerMessage.includes("booking")) {
    return `To book a resource in Campus Companion:
1. Go to the Resources page
2. Browse available resources (labs, classrooms, etc.)
3. Click on a resource to see details and availability
4. Click "Book Resource" and select your preferred date and time
5. Enter the purpose and submit your booking request
6. Admins will review and approve/reject your request
7. You'll receive a notification when your booking status updates`;
  }

  if (lowerMessage.includes("cancel") && lowerMessage.includes("booking")) {
    return `To cancel a booking:
1. Go to "My Bookings" page
2. Find the booking you want to cancel
3. If the booking status is "pending", you can cancel it
4. Approved bookings may require admin approval to cancel
5. Click the "Cancel" button and confirm`;
  }

  if (lowerMessage.includes("status") || lowerMessage.includes("pending") || lowerMessage.includes("approved")) {
    return `Booking statuses in Campus Companion:
• Pending: Admin hasn't reviewed your request yet
• Approved: Your booking is confirmed
• Rejected: Admin declined your booking request

You'll receive notifications when your booking status changes.`;
  }

  // Resource-related questions
  if (lowerMessage.includes("resource")) {
    return `Campus resources available for booking include:
• Labs (Computer, Physics, Chemistry labs)
• Classrooms (Various sizes)
• Seminar Halls
• Discussion Rooms

You can browse all resources on the Resources page. Click on any resource to see:
• Description and location
• Capacity
• Availability
• How to book it`;
  }

  // Profile and notification questions
  if (lowerMessage.includes("profile")) {
    return `To update your profile:
1. Click on "Profile" in the navigation menu
2. Edit your information (name, email, department, year)
3. Save your changes

Your profile helps admins understand your needs and contact you about bookings.`;
  }

  if (lowerMessage.includes("notification")) {
    return `Notifications in Campus Companion:
• You receive notifications when your booking status changes (approved/rejected)
• Click the notification bell in the navbar to view notifications
• Notifications appear in the notification panel`;
  }

  // Admin-specific questions
  if (userRole === "admin") {
    if (lowerMessage.includes("student")) {
      return `As an admin, you can:
• View all registered students on the "Students" page
• See student details (name, email, department, year)
• Monitor their booking activity`;
    }

    if (lowerMessage.includes("manage") || lowerMessage.includes("resource")) {
      return `As an admin, you can manage resources:
1. Go to "Resources" page
2. View all resources
3. Click "Add Resource" to create a new resource
4. Edit existing resources to update details
5. Delete resources if no longer needed

When managing resources, specify name, location, capacity, and description.`;
    }

    if (lowerMessage.includes("booking")) {
      return `As an admin, you can manage bookings:
1. Go to "Bookings" page
2. View all pending/approved/rejected bookings
3. Review booking details and student info
4. Click "Approve" to confirm a booking
5. Click "Reject" to decline a booking
6. Notifications are automatically sent to students`;
    }
  }

  // General help
  if (lowerMessage.includes("help") || lowerMessage.includes("how")) {
    const role = userRole === "admin" ? "Administrator" : "Student";
    return `Campus Companion is a resource booking system for ${role}s.

Key features:
• View available resources
• Create booking requests
• Track booking status
• Receive notifications
• Manage your profile

Navigate using the menu bar. Click the "Campus Assistant" button anytime for help!`;
  }

  // Default response
  return `I'm Campus Assistant, here to help! You can ask me about:
• How to book resources
• Booking status and cancellations
• Available resources
• Your profile
• Notifications
• And more!

Feel free to ask any questions about using Campus Companion.`;
}

// Main server handler
serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return handleCors();
  }

  // Only allow POST requests
  if (req.method !== "POST") {
    return new Response("Method not allowed", {
      status: 405,
      headers: corsHeaders,
    });
  }

  return handleAIRequest(req);
});
