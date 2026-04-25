-- ============================================================
-- AdmitSphere RLS Fix Script
-- Run this in Supabase SQL Editor (Dashboard > SQL Editor)
-- This fixes the 403 Forbidden errors on colleges/courses/exams
-- ============================================================

-- 1. Ensure public tables have RLS DISABLED (anyone can read)
ALTER TABLE colleges DISABLE ROW LEVEL SECURITY;
ALTER TABLE courses DISABLE ROW LEVEL SECURITY;
ALTER TABLE exams DISABLE ROW LEVEL SECURITY;

-- 1b. Make college_id and course_id nullable in applications
-- (users may apply to colleges not yet imported into the database)
ALTER TABLE applications ALTER COLUMN college_id DROP NOT NULL;
ALTER TABLE applications ALTER COLUMN course_id DROP NOT NULL;

-- 2. Enable RLS on applications but add proper policies
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to avoid duplicates)
DROP POLICY IF EXISTS applications_select_policy ON applications;
DROP POLICY IF EXISTS applications_insert_policy ON applications;
DROP POLICY IF EXISTS applications_update_policy ON applications;

-- Users can see their own applications
CREATE POLICY applications_select_policy ON applications
  FOR SELECT USING (auth.uid() = user_id);

-- Users can insert their own applications
CREATE POLICY applications_insert_policy ON applications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own applications
CREATE POLICY applications_update_policy ON applications
  FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 3. Fix users table policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS users_select_policy ON users;
DROP POLICY IF EXISTS users_update_policy ON users;
DROP POLICY IF EXISTS users_insert_policy ON users;

-- Users can read their own profile
CREATE POLICY users_select_policy ON users
  FOR SELECT USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY users_update_policy ON users
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Users can insert their own profile (for first-time creation)
CREATE POLICY users_insert_policy ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- 4. Fix user_documents policies
ALTER TABLE user_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS user_documents_select ON user_documents;
DROP POLICY IF EXISTS user_documents_insert ON user_documents;
DROP POLICY IF EXISTS user_documents_update ON user_documents;
DROP POLICY IF EXISTS user_documents_delete ON user_documents;

CREATE POLICY user_documents_select ON user_documents
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY user_documents_insert ON user_documents
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY user_documents_update ON user_documents
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY user_documents_delete ON user_documents
  FOR DELETE USING (auth.uid() = user_id);

-- 5. Fix academic_details policies
ALTER TABLE academic_details ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS academic_details_select ON academic_details;
DROP POLICY IF EXISTS academic_details_insert ON academic_details;
DROP POLICY IF EXISTS academic_details_update ON academic_details;
DROP POLICY IF EXISTS academic_details_delete ON academic_details;

CREATE POLICY academic_details_select ON academic_details
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY academic_details_insert ON academic_details
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY academic_details_update ON academic_details
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY academic_details_delete ON academic_details
  FOR DELETE USING (auth.uid() = user_id);

-- 6. Also disable RLS on related public tables
DO $$ BEGIN
  ALTER TABLE exam_colleges DISABLE ROW LEVEL SECURITY;
EXCEPTION WHEN undefined_table THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE course_exams DISABLE ROW LEVEL SECURITY;
EXCEPTION WHEN undefined_table THEN NULL;
END $$;
