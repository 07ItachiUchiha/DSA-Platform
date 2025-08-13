-- MANUAL USER CONFIRMATION - Run this in Supabase SQL Editor
-- Only use this if you want to keep email confirmation enabled

-- View all unconfirmed users
SELECT 
  id,
  email,
  email_confirmed_at,
  created_at
FROM auth.users 
WHERE email_confirmed_at IS NULL;

-- Manually confirm all existing users (ONLY RUN IF YOU TRUST THESE EMAILS)
-- Uncomment the lines below if you want to confirm all pending users:

-- UPDATE auth.users 
-- SET 
--   email_confirmed_at = NOW(),
--   updated_at = NOW()
-- WHERE email_confirmed_at IS NULL;

-- To confirm a specific user, replace 'user-email@example.com' with the actual email:
-- UPDATE auth.users 
-- SET 
--   email_confirmed_at = NOW(),
--   updated_at = NOW()
-- WHERE email = 'user-email@example.com' AND email_confirmed_at IS NULL;
