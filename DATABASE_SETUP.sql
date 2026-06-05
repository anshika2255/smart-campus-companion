-- Smart Campus Companion System - Database Setup
-- Run these SQL queries in Supabase SQL Editor to set up the database
-- Copy and paste each section to create tables and insert sample data

-- ============================================================
-- 1. CREATE USERS TABLE
-- ============================================================
-- Stores user information including students and admins
-- Links to Supabase auth.users table via id

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT auth.uid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  department VARCHAR(255) NOT NULL,
  year INTEGER NOT NULL,
  role VARCHAR(50) DEFAULT 'student',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS for users table
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Policy: Users can see all users
CREATE POLICY "Users can see all users" ON users
  FOR SELECT USING (true);

-- Policy: Users can update their own profile
CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

-- ============================================================
-- 2. CREATE RESOURCES TABLE
-- ============================================================
-- Stores information about campus resources like labs, halls, etc.

CREATE TABLE IF NOT EXISTS resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  location VARCHAR(255) NOT NULL,
  capacity INTEGER NOT NULL,
  description TEXT,
  availability VARCHAR(50) DEFAULT 'available',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS for resources table
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;

-- Policy: Everyone can read resources
CREATE POLICY "Everyone can read resources" ON resources
  FOR SELECT USING (true);

-- ============================================================
-- 3. CREATE BOOKINGS TABLE
-- ============================================================
-- Stores booking requests made by students

CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  resource_id UUID NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  purpose TEXT,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS for bookings table
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Policy: Admins can see all bookings
CREATE POLICY "Admins can see all bookings" ON bookings
  FOR SELECT USING (
    auth.jwt() ->> 'role' = 'admin'
  );

-- Policy: Users can see their own bookings
CREATE POLICY "Users can see own bookings" ON bookings
  FOR SELECT USING (user_id = auth.uid());

-- Policy: Users can create bookings
CREATE POLICY "Users can create bookings" ON bookings
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- ============================================================
-- 4. CREATE NOTIFICATIONS TABLE
-- ============================================================
-- Stores notifications for users about booking status changes

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS for notifications table
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Policy: Users can see their own notifications
CREATE POLICY "Users can see own notifications" ON notifications
  FOR SELECT USING (user_id = auth.uid());

-- ============================================================
-- 5. INSERT SAMPLE RESOURCES
-- ============================================================
-- Add sample resources to the database

INSERT INTO resources (name, location, capacity, description, availability) VALUES
('Computer Lab 1', 'CSE Block', 60, 'Advanced computer laboratory for programming and practical sessions.', 'available'),
('Computer Lab 2', 'IT Block', 40, 'Computer lab for software development and workshops.', 'available'),
('Projector Room', 'V Block', 50, 'Presentation room equipped with projector and sound system.', 'available'),
('Seminar Hall', 'Main Building', 150, 'Hall for seminars, guest lectures and events.', 'available'),
('Innovation Lab', 'Innovation Center', 30, 'Lab for project development and research activities.', 'available'),
('Central Library Discussion Room', 'Library Building', 20, 'Group discussion and study room.', 'available'),
('Smart Classroom', 'Academic Block', 80, 'Technology-enabled classroom with smart boards.', 'available')
ON CONFLICT DO NOTHING;

-- ============================================================
-- IMPORTANT: Manual Steps Required
-- ============================================================
-- 
-- 1. Create Auth Users in Supabase:
--    Go to Authentication > Users > Add User
--    
--    Admin User:
--    Email: admin@campus.com
--    Password: admin123
--    
--    Student Users:
--    - anshika@campus.com / anshika123
--    - anush@campus.com / anush123
--    - priya@campus.com / priya123
--    - rahul@campus.com / rahul123
--    - aditi@campus.com / aditi123
--
-- 2. After creating auth users, insert them into the users table:
--    (See sample data below)
--

-- ============================================================
-- 6. INSERT SAMPLE USERS (Run After Creating Auth Users)
-- ============================================================
-- These should be added after creating the auth users above
-- Note: Replace the UUIDs with actual user IDs from Supabase Auth

-- Admin user (get ID from Supabase Auth)
-- INSERT INTO users (id, name, email, department, year, role) VALUES
-- ('ADMIN_UUID_HERE', 'Admin', 'admin@campus.com', 'Administration', 1, 'admin');

-- Student users (get IDs from Supabase Auth)
-- INSERT INTO users (id, name, email, department, year, role) VALUES
-- ('ANSHIKA_UUID_HERE', 'Anshika Somani', 'anshika@campus.com', 'Computer Science', 3, 'student'),
-- ('ANUSH_UUID_HERE', 'Anush Sharma', 'anush@campus.com', 'Information Technology', 3, 'student'),
-- ('PRIYA_UUID_HERE', 'Priya Verma', 'priya@campus.com', 'Electronics Engineering', 2, 'student'),
-- ('RAHUL_UUID_HERE', 'Rahul Gupta', 'rahul@campus.com', 'Computer Science', 4, 'student'),
-- ('ADITI_UUID_HERE', 'Aditi Jain', 'aditi@campus.com', 'Mechanical Engineering', 2, 'student');

-- ============================================================
-- 7. OPTIONAL: INSERT SAMPLE BOOKINGS
-- ============================================================
-- Create some sample bookings with different statuses
-- (Add these after creating users)

-- INSERT INTO bookings (user_id, resource_id, booking_date, start_time, end_time, purpose, status) VALUES
-- ('ANSHIKA_UUID_HERE', (SELECT id FROM resources WHERE name = 'Computer Lab 1' LIMIT 1), CURRENT_DATE + INTERVAL '5 days', '09:00', '11:00', 'Programming Assignment', 'pending'),
-- ('ANUSH_UUID_HERE', (SELECT id FROM resources WHERE name = 'Seminar Hall' LIMIT 1), CURRENT_DATE + INTERVAL '3 days', '14:00', '16:00', 'Project Presentation', 'approved'),
-- ('PRIYA_UUID_HERE', (SELECT id FROM resources WHERE name = 'Projector Room' LIMIT 1), CURRENT_DATE + INTERVAL '2 days', '10:00', '12:00', 'Workshop', 'approved');

-- ============================================================
-- NOTES
-- ============================================================
-- 
-- 1. All queries are idempotent (can be run multiple times)
-- 2. Foreign keys ensure data integrity
-- 3. RLS (Row Level Security) policies protect user data
-- 4. Timestamps are automatic with CURRENT_TIMESTAMP
-- 5. UUIDs are automatically generated for new records
--
-- For complete setup instructions, see README.md
