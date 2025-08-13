-- SECURITY IMPROVEMENTS - Run this in Supabase SQL Editor after the main setup

-- Fix 1: Update functions with secure search_path
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER 
SECURITY DEFINER 
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$;

-- Fix 2: Update updated_at function with secure search_path
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER 
SECURITY DEFINER 
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Fix 3: Enable RLS on auth.users if not already enabled (optional, usually managed by Supabase)
-- This is typically handled by Supabase automatically

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'Security improvements applied successfully!';
  RAISE NOTICE '1. Functions now have secure search_path';
  RAISE NOTICE '2. Next: Enable password protection in Auth settings';
  RAISE NOTICE '3. Next: Configure MFA options in Auth settings';
END $$;
