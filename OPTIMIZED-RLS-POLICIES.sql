-- PERFORMANCE OPTIMIZED RLS POLICIES
-- Run this in Supabase SQL Editor to fix performance warnings

-- First, drop existing policies
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

DROP POLICY IF EXISTS "Users can view own progress" ON user_progress;
DROP POLICY IF EXISTS "Users can update own progress" ON user_progress;
DROP POLICY IF EXISTS "Users can insert own progress" ON user_progress;
DROP POLICY IF EXISTS "Users can delete own progress" ON user_progress;

DROP POLICY IF EXISTS "Users can view own stats" ON user_stats;
DROP POLICY IF EXISTS "Users can update own stats" ON user_stats;
DROP POLICY IF EXISTS "Users can insert own stats" ON user_stats;

-- Create optimized policies for profiles table
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING ((select auth.uid()) = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING ((select auth.uid()) = id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK ((select auth.uid()) = id);

-- Create optimized policies for user_progress table
CREATE POLICY "Users can view own progress" ON user_progress
  FOR SELECT USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own progress" ON user_progress
  FOR UPDATE USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own progress" ON user_progress
  FOR INSERT WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own progress" ON user_progress
  FOR DELETE USING ((select auth.uid()) = user_id);

-- Create optimized policies for user_stats table
CREATE POLICY "Users can view own stats" ON user_stats
  FOR SELECT USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own stats" ON user_stats
  FOR UPDATE USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own stats" ON user_stats
  FOR INSERT WITH CHECK ((select auth.uid()) = user_id);

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'Performance optimized RLS policies created successfully!';
  RAISE NOTICE 'All auth.uid() calls are now wrapped in subqueries for better performance.';
END $$;
