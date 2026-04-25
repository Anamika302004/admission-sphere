-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  phone TEXT,
  date_of_birth DATE,
  gender VARCHAR(50),
  address TEXT,
  city TEXT,
  state TEXT,
  pincode TEXT,
  user_type VARCHAR(50) NOT NULL DEFAULT 'student', -- student, counselor, admin, institution
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create colleges table
CREATE TABLE IF NOT EXISTS colleges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE,
  description TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  country TEXT DEFAULT 'India',
  established_year INT,
  university_name TEXT,
  website TEXT,
  email TEXT,
  phone TEXT,
  logo_url TEXT,
  cover_image_url TEXT,
  rating DECIMAL(3, 1),
  total_reviews INT DEFAULT 0,
  placement_rate DECIMAL(5, 2),
  avg_package DECIMAL(10, 2),
  highest_package DECIMAL(10, 2),
  is_premium BOOLEAN DEFAULT FALSE,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create courses table
CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  college_id UUID NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT,
  code TEXT,
  description TEXT,
  stream VARCHAR(100) NOT NULL, -- Engineering, Management, Arts, Commerce, Science, Law, etc.
  specialization TEXT,
  duration_months INT,
  duration_years INT,
  fees DECIMAL(12, 2),
  eligibility TEXT,
  seats_available INT,
  cutoff_score DECIMAL(5, 2),
  placement_rate DECIMAL(5, 2),
  avg_package DECIMAL(10, 2),
  highest_package DECIMAL(10, 2),
  course_type VARCHAR(50), -- UG, PG, Diploma, Certificate
  approval_status VARCHAR(50) DEFAULT 'approved',
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create exams table
CREATE TABLE IF NOT EXISTS exams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE,
  exam_code VARCHAR(50) UNIQUE,
  description TEXT,
  stream VARCHAR(100),
  exam_type VARCHAR(50) NOT NULL, -- entrance, national, state, etc.
  conducting_body TEXT,
  exam_date DATE,
  registration_start_date DATE,
  registration_end_date DATE,
  registration_fee DECIMAL(10, 2),
  duration_minutes INT,
  total_marks INT,
  marking_scheme TEXT,
  exam_format VARCHAR(50), -- online, offline, hybrid
  difficulty_level VARCHAR(50), -- easy, moderate, hard
  is_completed BOOLEAN DEFAULT FALSE,
  application_link TEXT,
  official_website TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create exam_colleges junction table (many-to-many)
CREATE TABLE IF NOT EXISTS exam_colleges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  college_id UUID NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
  is_primary_exam BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(exam_id, college_id)
);

-- Create course_exams junction table (many-to-many)
CREATE TABLE IF NOT EXISTS course_exams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  min_score DECIMAL(5, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(course_id, exam_id)
);

-- Create applications table
CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  college_id UUID NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  exam_id UUID REFERENCES exams(id) ON DELETE SET NULL,
  exam_score DECIMAL(5, 2),
  application_status VARCHAR(50) DEFAULT 'draft', -- draft, submitted, shortlisted, selected, rejected, waitlisted
  application_date TIMESTAMP WITH TIME ZONE,
  response_date TIMESTAMP WITH TIME ZONE,
  documents_uploaded JSONB DEFAULT '{}',
  notes TEXT,
  priority_rank INT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create saved_items table
CREATE TABLE IF NOT EXISTS saved_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_type VARCHAR(50) NOT NULL, -- college, course, exam
  item_id UUID NOT NULL,
  notes TEXT,
  saved_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, item_type, item_id)
);

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT,
  notification_type VARCHAR(50), -- exam_deadline, application_status, new_course, etc.
  related_exam_id UUID REFERENCES exams(id) ON DELETE SET NULL,
  related_college_id UUID REFERENCES colleges(id) ON DELETE SET NULL,
  is_read BOOLEAN DEFAULT FALSE,
  action_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  read_at TIMESTAMP WITH TIME ZONE
);

-- Create search_logs table
CREATE TABLE IF NOT EXISTS search_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  search_query TEXT NOT NULL,
  search_type VARCHAR(50), -- college, course, exam
  results_count INT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX idx_colleges_state ON colleges(state);
CREATE INDEX idx_colleges_city ON colleges(city);
CREATE INDEX idx_colleges_is_premium ON colleges(is_premium);
CREATE INDEX idx_colleges_is_featured ON colleges(is_featured);
CREATE INDEX idx_courses_college_id ON courses(college_id);
CREATE INDEX idx_courses_stream ON courses(stream);
CREATE INDEX idx_courses_specialization ON courses(specialization);
CREATE INDEX idx_exams_stream ON exams(stream);
CREATE INDEX idx_exams_exam_type ON exams(exam_type);
CREATE INDEX idx_exams_exam_date ON exams(exam_date);
CREATE INDEX idx_exam_colleges_exam_id ON exam_colleges(exam_id);
CREATE INDEX idx_exam_colleges_college_id ON exam_colleges(college_id);
CREATE INDEX idx_applications_user_id ON applications(user_id);
CREATE INDEX idx_applications_college_id ON applications(college_id);
CREATE INDEX idx_applications_status ON applications(application_status);
CREATE INDEX idx_saved_items_user_id ON saved_items(user_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);

-- Create GIN indexes for full-text search
CREATE INDEX idx_colleges_name_gin ON colleges USING GIN (name gin_trgm_ops);
CREATE INDEX idx_courses_name_gin ON courses USING GIN (name gin_trgm_ops);
CREATE INDEX idx_exams_name_gin ON exams USING GIN (name gin_trgm_ops);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_colleges_updated_at BEFORE UPDATE ON colleges
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_courses_updated_at BEFORE UPDATE ON courses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_exams_updated_at BEFORE UPDATE ON exams
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_applications_updated_at BEFORE UPDATE ON applications
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Users can only view their own profile
CREATE POLICY users_select_policy ON users
  FOR SELECT
  USING (auth.uid() = id OR auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY users_update_policy ON users
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Users can view all colleges, courses, exams (public data)
-- But only authenticated users can view applications, saved items
CREATE POLICY applications_select_policy ON applications
  FOR SELECT
  USING (auth.uid() = user_id OR auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY applications_insert_policy ON applications
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY applications_update_policy ON applications
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Saved items policies
CREATE POLICY saved_items_select_policy ON saved_items
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY saved_items_insert_policy ON saved_items
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY saved_items_delete_policy ON saved_items
  FOR DELETE
  USING (auth.uid() = user_id);

-- Notifications policies
CREATE POLICY notifications_select_policy ON notifications
  FOR SELECT
  USING (auth.uid() = user_id);

-- Make colleges, courses, exams publicly readable
ALTER TABLE colleges DISABLE ROW LEVEL SECURITY;
ALTER TABLE courses DISABLE ROW LEVEL SECURITY;
ALTER TABLE exams DISABLE ROW LEVEL SECURITY;
ALTER TABLE exam_colleges DISABLE ROW LEVEL SECURITY;
ALTER TABLE course_exams DISABLE ROW LEVEL SECURITY;
ALTER TABLE search_logs DISABLE ROW LEVEL SECURITY;
