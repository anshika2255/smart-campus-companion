// Configuration File for Supabase
// This file contains environment setup instructions

/*
=====================================
SUPABASE CONFIGURATION GUIDE
=====================================

1. GET YOUR CREDENTIALS FROM SUPABASE:

   Step 1: Visit https://app.supabase.com
   Step 2: Sign in with your account
   Step 3: Click on your project
   Step 4: Go to Settings > API
   Step 5: You'll see:
           - Project URL (labeled as "URL")
           - Anon Key (under "API Key")

   Example:
   - URL: https://your-project-id.supabase.co
   - Anon Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

2. UPDATE FILE: src/supabaseClient.js

   Replace these lines:
   
   const SUPABASE_URL = 'https://your-project.supabase.co';
   const SUPABASE_ANON_KEY = 'your-anon-key-here';

   With YOUR actual credentials from Supabase.

3. KEEP YOUR CREDENTIALS SECRET:

   - Never commit your credentials to Git
   - Don't share your Anon Key publicly
   - Use environment variables in production (see note below)

4. FOR PRODUCTION:

   Create a .env file in the project root:
   
   VITE_SUPABASE_URL=your-project-url
   VITE_SUPABASE_ANON_KEY=your-anon-key

   Then update supabaseClient.js:
   
   const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
   const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

=====================================
TROUBLESHOOTING
=====================================

Issue: "Connection failed"
Solution: Check if your URL and Anon Key are correct
         Verify you copied them without extra spaces

Issue: "Auth error"
Solution: Ensure authentication is enabled in Supabase
         Go to Authentication > Providers > Email/Password

Issue: "Table not found"
Solution: Run the SQL queries from DATABASE_SETUP.sql
         in Supabase SQL Editor

Issue: "401 Unauthorized"
Solution: Check your Anon Key is correct
         Verify RLS policies are set correctly

=====================================
DATABASE TABLES EXPLANATION
=====================================

1. USERS TABLE:
   - Stores student and admin information
   - Links to Supabase auth.users for authentication
   - Fields: id, name, email, department, year, role, created_at

2. RESOURCES TABLE:
   - Stores information about campus resources
   - Examples: labs, classrooms, seminar halls, etc.
   - Fields: id, name, location, capacity, description, availability, created_at

3. BOOKINGS TABLE:
   - Stores resource booking requests from students
   - Links to users and resources tables
   - Fields: id, user_id, resource_id, booking_date, start_time, end_time, purpose, status, created_at

4. NOTIFICATIONS TABLE:
   - Stores notifications for booking status updates
   - Links to users table
   - Fields: id, user_id, message, is_read, created_at

=====================================
API AUTHENTICATION
=====================================

All API calls use Supabase authentication:

1. Student Registration:
   - Email and password sent to Supabase Auth
   - User profile created in 'users' table
   - Access token generated for session

2. Login:
   - Email and password verified by Supabase Auth
   - User data fetched from 'users' table
   - Role (admin/student) checked for access control

3. Protected Routes:
   - Check if user is authenticated
   - Check user role
   - Redirect if unauthorized

=====================================
BEST PRACTICES
=====================================

1. SECURITY:
   - Use Anon Key only (not Service Key) in frontend
   - Enable RLS (Row Level Security) on all tables
   - Set proper RLS policies for each table
   - Never expose your Service Key

2. DATA VALIDATION:
   - Validate inputs on frontend before sending
   - Use email regex for email validation
   - Check date/time validity for bookings
   - Validate password strength

3. ERROR HANDLING:
   - Show user-friendly error messages
   - Log errors for debugging
   - Retry failed requests when appropriate
   - Don't expose sensitive error details

4. PERFORMANCE:
   - Cache frequently accessed data
   - Paginate large result sets
   - Use indexes on commonly queried columns
   - Minimize API calls where possible

=====================================
COMMON API ENDPOINTS
=====================================

Authentication:
- POST /auth/v1/signup - Register new user
- POST /auth/v1/token - Login user
- POST /auth/v1/logout - Logout user

Users:
- GET /rest/v1/users - Get all users
- GET /rest/v1/users?id=eq.VALUE - Get specific user
- POST /rest/v1/users - Create user
- PATCH /rest/v1/users - Update user
- DELETE /rest/v1/users - Delete user

Resources:
- GET /rest/v1/resources - Get all resources
- POST /rest/v1/resources - Create resource
- PATCH /rest/v1/resources - Update resource
- DELETE /rest/v1/resources - Delete resource

Bookings:
- GET /rest/v1/bookings - Get all bookings
- POST /rest/v1/bookings - Create booking
- PATCH /rest/v1/bookings - Update booking status
- DELETE /rest/v1/bookings - Cancel booking

Notifications:
- GET /rest/v1/notifications - Get user notifications
- PATCH /rest/v1/notifications - Mark as read

All requests should include:
- Headers: Authorization: Bearer <token>
- Content-Type: application/json

=====================================
DEBUGGING TIPS
=====================================

1. Check Network Requests:
   - Open browser DevTools (F12)
   - Go to Network tab
   - Look for failed requests
   - Check response status and body

2. Check Console Errors:
   - Open browser Console
   - Look for JavaScript errors
   - Check API error messages

3. Check Supabase Logs:
   - Go to Supabase Dashboard
   - Check Database > Logs for SQL errors
   - Check Authentication > Logs for auth errors

4. Enable Debug Logging:
   - Add console.log() statements
   - Use debugger breakpoints
   - Check browser DevTools

5. Test Queries in SQL Editor:
   - Run SQL queries directly
   - Check if data exists
   - Verify table structure

=====================================
*/

export const SUPABASE_CONFIG = {
  url: 'https://your-project.supabase.co',
  anonKey: 'your-anon-key-here',
  timeout: 10000,
};

// For more information, visit:
// https://supabase.com/docs
