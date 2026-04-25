-- ============================================================
-- AdmitSphere Schema Updates
-- Run this in Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

-- 1. Add missing columns to users table for complete profile
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS father_name TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS mother_name TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS guardian_phone TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS street_address TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS preferred_stream TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS preferred_locations TEXT[];
ALTER TABLE users ADD COLUMN IF NOT EXISTS budget_min DECIMAL(12, 2);
ALTER TABLE users ADD COLUMN IF NOT EXISTS budget_max DECIMAL(12, 2);
ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_complete BOOLEAN DEFAULT FALSE;

-- 2. Create academic_details table for user education history
CREATE TABLE IF NOT EXISTS academic_details (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  education_level VARCHAR(50) NOT NULL, -- 10th, 12th, UG, PG
  board_university TEXT,
  year_of_passing INT,
  percentage_cgpa TEXT,
  school_college_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Create exam_scores table for user's entrance exam scores
CREATE TABLE IF NOT EXISTS exam_scores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exam_name VARCHAR(100) NOT NULL,
  exam_year INT,
  score TEXT,
  rank TEXT,
  percentile TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Create user_documents table for personal drive
CREATE TABLE IF NOT EXISTS user_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  document_type VARCHAR(50) NOT NULL, -- aadhar, pan, marksheet_10th, marksheet_12th, ews
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL, -- storage path in Supabase bucket
  file_size BIGINT,
  mime_type TEXT,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, document_type)
);

-- 5. Add indexes for new tables
CREATE INDEX IF NOT EXISTS idx_academic_details_user_id ON academic_details(user_id);
CREATE INDEX IF NOT EXISTS idx_exam_scores_user_id ON exam_scores(user_id);
CREATE INDEX IF NOT EXISTS idx_user_documents_user_id ON user_documents(user_id);
CREATE INDEX IF NOT EXISTS idx_user_documents_type ON user_documents(document_type);

-- 6. Enable RLS on new tables
ALTER TABLE academic_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_documents ENABLE ROW LEVEL SECURITY;

-- 7. RLS Policies for academic_details
CREATE POLICY academic_details_select ON academic_details
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY academic_details_insert ON academic_details
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY academic_details_update ON academic_details
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY academic_details_delete ON academic_details
  FOR DELETE USING (auth.uid() = user_id);

-- 8. RLS Policies for exam_scores
CREATE POLICY exam_scores_select ON exam_scores
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY exam_scores_insert ON exam_scores
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY exam_scores_update ON exam_scores
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY exam_scores_delete ON exam_scores
  FOR DELETE USING (auth.uid() = user_id);

-- 9. RLS Policies for user_documents
CREATE POLICY user_documents_select ON user_documents
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY user_documents_insert ON user_documents
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY user_documents_update ON user_documents
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY user_documents_delete ON user_documents
  FOR DELETE USING (auth.uid() = user_id);

-- 10. Add insert policy for users table (needed for sign-up trigger)
CREATE POLICY users_insert_policy ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- 11. Updated_at triggers for new tables
CREATE TRIGGER update_academic_details_updated_at BEFORE UPDATE ON academic_details
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_exam_scores_updated_at BEFORE UPDATE ON exam_scores
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 12. Function to auto-create user profile on sign-up
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop existing trigger if any and recreate
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- STORAGE BUCKETS (Run these separately or via Supabase Dashboard)
-- Go to Storage in Supabase Dashboard and create these buckets:
-- 
-- 1. Bucket: "user-avatars" (Public: true)
-- 2. Bucket: "user-documents" (Public: false - private)
--
-- Or run the following SQL:
-- ============================================================

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public) 
VALUES ('user-avatars', 'user-avatars', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public) 
VALUES ('user-documents', 'user-documents', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for user-avatars (public read, authenticated write)
CREATE POLICY "Avatar read access" ON storage.objects
  FOR SELECT USING (bucket_id = 'user-avatars');

CREATE POLICY "Avatar upload access" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'user-avatars' 
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Avatar update access" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'user-avatars' 
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Avatar delete access" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'user-avatars' 
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Storage policies for user-documents (private - only owner)
CREATE POLICY "Document read access" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'user-documents' 
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Document upload access" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'user-documents' 
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Document update access" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'user-documents' 
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Document delete access" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'user-documents' 
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
