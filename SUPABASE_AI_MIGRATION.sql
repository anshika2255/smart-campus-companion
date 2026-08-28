-- ============================================================
-- SUPABASE DATABASE MIGRATION: AI ASSISTANT INTEGRATION
-- ============================================================
-- 
-- MIGRATION TYPE: ADDITIVE ONLY
-- PURPOSE: Add conversation logging for the AI Assistant
-- IMPACT: Creates ONE new table - does NOT modify existing tables
-- SAFETY: No data loss, no existing tables modified, fully reversible
-- 
-- EXECUTION: Copy and paste this entire block into Supabase SQL Editor
-- ============================================================

-- ============================================================
-- 1. CREATE AI_CHAT_LOGS TABLE
-- ============================================================
-- Purpose: Stores conversation history between users and AI Assistant
-- This table is independent and does not affect existing functionality
-- 
-- NOTE: This table is OPTIONAL - the chatbot works without it
-- If any error occurs during insertion, the chatbot continues to work
-- ============================================================

CREATE TABLE IF NOT EXISTS ai_chat_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user_message TEXT NOT NULL,
  ai_response TEXT NOT NULL,
  user_role VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 2. CREATE INDEXES FOR PERFORMANCE
-- ============================================================
-- Indexes help query the logs efficiently when analyzing usage
-- These are optional but recommended for better performance
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_ai_chat_logs_user_id ON ai_chat_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_chat_logs_created_at ON ai_chat_logs(created_at);

-- ============================================================
-- 3. ENABLE ROW LEVEL SECURITY (RLS)
-- ============================================================
-- RLS ensures users can only see their own conversations
-- This matches the security model of your existing tables
-- ============================================================

ALTER TABLE ai_chat_logs ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 4. CREATE RLS POLICIES
-- ============================================================
-- Policy 1: Admins can view ALL chat logs for analytics
-- Policy 2: Regular users can only view their own chat logs
-- 
-- NOTE: Users can view their own logs to see conversation history
--       Admins can see all logs for system analysis and improvement
-- ============================================================

-- Policy: Admins can see all AI chat logs
CREATE POLICY "Admins can see all AI logs" ON ai_chat_logs
  FOR SELECT USING (
    auth.jwt() ->> 'role' = 'admin'
  );

-- Policy: Users can see only their own AI chat logs
CREATE POLICY "Users can see own AI logs" ON ai_chat_logs
  FOR SELECT USING (user_id = auth.uid());

-- ============================================================
-- 5. CREATE FUNCTION FOR ANALYTICS (OPTIONAL)
-- ============================================================
-- This function helps you get insights about AI usage
-- Useful for understanding what students/admins ask about
-- ============================================================

CREATE OR REPLACE FUNCTION get_ai_chat_stats()
RETURNS TABLE (
  total_conversations BIGINT,
  unique_users BIGINT,
  last_chat_time TIMESTAMP,
  student_messages BIGINT,
  admin_messages BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*) as total_conversations,
    COUNT(DISTINCT user_id) as unique_users,
    MAX(created_at) as last_chat_time,
    COUNT(*) FILTER (WHERE user_role = 'student') as student_messages,
    COUNT(*) FILTER (WHERE user_role = 'admin') as admin_messages
  FROM ai_chat_logs;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- VERIFICATION & SAFETY CHECKS
-- ============================================================
-- 
-- Run these queries AFTER executing the migration to verify:
-- 
-- 1. Check if table was created successfully:
--    SELECT * FROM information_schema.tables WHERE table_name = 'ai_chat_logs';
--
-- 2. Check if RLS is enabled:
--    SELECT tablename FROM pg_tables WHERE tablename = 'ai_chat_logs';
--    SELECT * FROM pg_policies WHERE tablename = 'ai_chat_logs';
--
-- 3. Check if indexes were created:
--    SELECT * FROM pg_indexes WHERE tablename = 'ai_chat_logs';
--
-- 4. Verify existing tables are UNCHANGED:
--    SELECT COUNT(*) FROM users;
--    SELECT COUNT(*) FROM resources;
--    SELECT COUNT(*) FROM bookings;
--    SELECT COUNT(*) FROM notifications;
--
-- ============================================================

-- ============================================================
-- ROLLBACK / UNDO (If needed)
-- ============================================================
-- If you need to remove this migration, run these commands:
-- 
-- DROP FUNCTION IF EXISTS get_ai_chat_stats();
-- DROP TABLE IF EXISTS ai_chat_logs;
--
-- This will completely remove the new table.
-- Your existing tables will remain 100% intact.
-- ============================================================
