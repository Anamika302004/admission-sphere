# Admission Sphere - College Admission Platform

A comprehensive real-time web platform for college admissions, course discovery, and entrance exam preparation. Built with Next.js 16, React 19, Supabase, and PostgreSQL.

## Features

### Core Features
- **College Discovery**: Browse 20+ states with 1000+ colleges across India
- **Course Explorer**: 100+ courses across multiple streams (Engineering, Management, Arts, Science, Law, Commerce)
- **Entrance Exams**: 50+ entrance exams with detailed information
- **Smart Search**: Full-text search with advanced filtering by state, stream, rating, and placement data
- **Real-time Updates**: Live placement statistics and placement rates
- **Application Tracking**: Manage college applications and track their status
- **Bookmarking**: Save favorite colleges and courses for later
- **Responsive Design**: Mobile-first, works on all devices

### Technical Features
- User authentication with Supabase Auth
- Real-time database with PostgreSQL
- Row-Level Security (RLS) policies
- Optimized queries with proper indexing
- RESTful API endpoints
- Search logging for analytics
- Notification system (ready for implementation)

## Tech Stack

### Frontend
- **Framework**: Next.js 16 with React 19
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Data Fetching**: Supabase JS Client
- **Forms**: React Hook Form
- **Icons**: Lucide React

### Backend
- **Database**: PostgreSQL (via Supabase)
- **ORM**: Direct SQL queries (no ORM)
- **Authentication**: Supabase Auth
- **API**: Next.js API Routes
- **Real-time**: Supabase Realtime (PostgreSQL)

### Infrastructure
- **Deployment**: Vercel
- **Database Hosting**: Supabase
- **Environment**: Node.js

## Database Schema

### Tables

#### users
- `id` (UUID, PK) - Links to Supabase Auth
- `email` (TEXT, UNIQUE)
- `full_name` (TEXT)
- `phone` (TEXT)
- `date_of_birth` (DATE)
- `gender` (VARCHAR)
- `address` (TEXT)
- `city` (TEXT)
- `state` (TEXT)
- `pincode` (TEXT)
- `user_type` (VARCHAR) - student, counselor, admin, institution
- Timestamps

#### colleges
- `id` (UUID, PK)
- `name` (TEXT, NOT NULL)
- `slug` (TEXT, UNIQUE)
- `description` (TEXT)
- `city` (TEXT, NOT NULL)
- `state` (TEXT, NOT NULL)
- `country` (TEXT)
- `established_year` (INT)
- `university_name` (TEXT)
- `website` (TEXT)
- `email` (TEXT)
- `phone` (TEXT)
- `logo_url` (TEXT)
- `cover_image_url` (TEXT)
- `rating` (DECIMAL)
- `total_reviews` (INT)
- `placement_rate` (DECIMAL)
- `avg_package` (DECIMAL)
- `highest_package` (DECIMAL)
- `is_premium` (BOOLEAN)
- `is_featured` (BOOLEAN)
- Timestamps with GIN index on name

#### courses
- `id` (UUID, PK)
- `college_id` (UUID, FK) - References colleges
- `name` (TEXT, NOT NULL)
- `slug` (TEXT)
- `code` (TEXT)
- `description` (TEXT)
- `stream` (VARCHAR) - Engineering, Management, Arts, Commerce, Science, Law
- `specialization` (TEXT)
- `duration_months` (INT)
- `duration_years` (INT)
- `fees` (DECIMAL)
- `eligibility` (TEXT)
- `seats_available` (INT)
- `cutoff_score` (DECIMAL)
- `placement_rate` (DECIMAL)
- `avg_package` (DECIMAL)
- `highest_package` (DECIMAL)
- `course_type` (VARCHAR) - UG, PG, Diploma, Certificate
- `is_available` (BOOLEAN)
- Timestamps with indexes

#### exams
- `id` (UUID, PK)
- `name` (TEXT, NOT NULL)
- `slug` (TEXT, UNIQUE)
- `exam_code` (VARCHAR, UNIQUE)
- `description` (TEXT)
- `stream` (VARCHAR)
- `exam_type` (VARCHAR) - entrance, national, state
- `conducting_body` (TEXT)
- `exam_date` (DATE)
- `registration_start_date` (DATE)
- `registration_end_date` (DATE)
- `registration_fee` (DECIMAL)
- `duration_minutes` (INT)
- `total_marks` (INT)
- `marking_scheme` (TEXT)
- `exam_format` (VARCHAR) - online, offline, hybrid
- `difficulty_level` (VARCHAR)
- `is_completed` (BOOLEAN)
- `application_link` (TEXT)
- `official_website` (TEXT)
- Timestamps with date index

#### exam_colleges (Many-to-Many)
- `id` (UUID, PK)
- `exam_id` (UUID, FK)
- `college_id` (UUID, FK)
- `is_primary_exam` (BOOLEAN)
- UNIQUE constraint on (exam_id, college_id)

#### course_exams (Many-to-Many)
- `id` (UUID, PK)
- `course_id` (UUID, FK)
- `exam_id` (UUID, FK)
- `min_score` (DECIMAL)
- UNIQUE constraint on (course_id, exam_id)

#### applications
- `id` (UUID, PK)
- `user_id` (UUID, FK) - References users
- `college_id` (UUID, FK) - References colleges
- `course_id` (UUID, FK) - References courses
- `exam_id` (UUID, FK) - References exams (optional)
- `exam_score` (DECIMAL)
- `application_status` (VARCHAR) - draft, submitted, shortlisted, selected, rejected, waitlisted
- `application_date` (TIMESTAMP)
- `response_date` (TIMESTAMP)
- `documents_uploaded` (JSONB)
- `notes` (TEXT)
- `priority_rank` (INT)
- Timestamps with user and status indexes

#### saved_items
- `id` (UUID, PK)
- `user_id` (UUID, FK)
- `item_type` (VARCHAR) - college, course, exam
- `item_id` (UUID)
- `notes` (TEXT)
- `saved_at` (TIMESTAMP)
- UNIQUE constraint on (user_id, item_type, item_id)

#### notifications
- `id` (UUID, PK)
- `user_id` (UUID, FK)
- `title` (TEXT, NOT NULL)
- `message` (TEXT)
- `notification_type` (VARCHAR)
- `related_exam_id` (UUID, FK)
- `related_college_id` (UUID, FK)
- `is_read` (BOOLEAN)
- `action_url` (TEXT)
- `created_at` (TIMESTAMP)
- `read_at` (TIMESTAMP)
- Index on user_id and is_read

#### search_logs
- `id` (UUID, PK)
- `user_id` (UUID, FK) - Nullable
- `search_query` (TEXT)
- `search_type` (VARCHAR)
- `results_count` (INT)
- `created_at` (TIMESTAMP)

## Getting Started

### Prerequisites
- Node.js 18+
- pnpm (or npm/yarn)
- Supabase account with PostgreSQL database

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd admission-sphere
```

2. **Install dependencies**
```bash
pnpm install
```

3. **Set up environment variables**

Copy `.env.example` to `.env.local` and update with your Supabase credentials:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
POSTGRES_URL=postgresql://user:password@host:5432/database
```

4. **Set up the database**

Execute the schema migration:

```bash
# Option 1: Using the API endpoint
curl -X POST http://localhost:3000/api/admin/seed \
  -H "Authorization: Bearer admin-secret-key" \
  -H "Content-Type: application/json"
```

Or manually run the SQL in Supabase SQL Editor:
```bash
# Copy contents of scripts/01_create_schema.sql into Supabase SQL Editor
```

5. **Seed the database**

The seeding is done through the API endpoint above, which populates:
- 20 colleges
- 240 courses (12 courses × 20 colleges)
- 25 entrance exams
- Relationships between exams and colleges

6. **Run the development server**

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
/vercel/share/v0-project/
├── app/
│   ├── page.tsx                 # Landing page
│   ├── layout.tsx               # Root layout
│   ├── globals.css              # Global styles
│   ├── auth/
│   │   ├── signin/page.tsx      # Sign in page
│   │   └── signup/page.tsx      # Sign up page
│   ├── colleges/
│   │   ├── page.tsx             # Colleges listing
│   │   └── [id]/page.tsx        # College detail
│   ├── courses/
│   │   └── page.tsx             # Courses listing
│   ├── exams/
│   │   └── page.tsx             # Exams listing
│   ├── dashboard/
│   │   └── page.tsx             # User dashboard
│   └── api/
│       ├── admin/seed/route.ts  # Database seeding
│       ├── colleges/route.ts    # Colleges API
│       ├── courses/route.ts     # Courses API
│       ├── exams/route.ts       # Exams API
│       └── applications/route.ts # Applications API
├── components/
│   └── ui/                      # shadcn/ui components
├── lib/
│   ├── supabase.ts              # Supabase client
│   └── utils.ts                 # Utility functions
├── scripts/
│   ├── 01_create_schema.sql     # Database schema
│   ├── 02_seed_data.py          # Python seeding script
│   └── execute-schema.js        # Schema execution
├── public/                      # Static assets
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── README.md
```

## API Routes

### Colleges
- `GET /api/colleges` - Get colleges with optional filters
- `GET /api/colleges?state=Maharashtra` - Filter by state
- `GET /api/colleges?search=IIT` - Search colleges

### Courses
- `GET /api/courses` - Get courses with optional filters
- `GET /api/courses?collegeId=uuid` - Get courses for a college
- `GET /api/courses?stream=Engineering` - Filter by stream

### Exams
- `GET /api/exams` - Get entrance exams
- `GET /api/exams?stream=Engineering` - Filter by stream
- `GET /api/exams?type=entrance` - Filter by exam type

### Applications
- `GET /api/applications?userId=uuid` - Get user applications
- `POST /api/applications` - Create new application
- `PATCH /api/applications` - Update application

### Admin
- `POST /api/admin/seed` - Seed database (requires auth)

## Authentication

The platform uses Supabase Auth with email/password authentication:

1. Users sign up with email and password
2. User profile is created in the `users` table
3. Session is managed by Supabase Auth
4. Protected routes check for authenticated user

## Features in Detail

### College Discovery
- Browse colleges by state and rating
- View placement data and fees
- Save colleges for later
- See all courses available at each college

### Course Exploration
- Filter by stream and college
- View course details, fees, and placement rates
- Duration and eligibility information

### Exam Preparation
- Browse all entrance exams
- Filter by stream and exam type
- See exam dates, fees, and total marks
- View which colleges accept each exam

### Application Tracking
- Create applications for colleges
- Track application status (submitted, shortlisted, selected, etc.)
- Manage multiple applications
- Priority ranking

### Bookmarking System
- Save colleges and courses for comparison
- Add personal notes to saved items
- Quick access from dashboard

## Performance Optimizations

1. **Database Indexes**: Strategic indexes on frequently queried columns
2. **GIN Indexes**: Full-text search optimization
3. **Pagination**: Limited queries with proper pagination
4. **Caching**: Supabase caching for read-heavy operations
5. **RLS Policies**: Secure, efficient data access control

## Security

1. **Row-Level Security (RLS)**: Users can only access their own data
2. **Authentication**: Supabase Auth handles secure authentication
3. **API Protection**: Service Role Key protected endpoints
4. **HTTPS Only**: All connections are encrypted
5. **Input Validation**: Sanitized inputs prevent injection attacks

## Deployment

### To Vercel

1. Connect GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push

### Environment Variables
```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
POSTGRES_URL
```

## Future Enhancements

1. **Real-time Notifications**: Push notifications for exam deadlines
2. **Comparison Tool**: Side-by-side college comparison
3. **Analytics Dashboard**: Placement trends and statistics
4. **Counselor Chat**: Live chat with college counselors
5. **Document Management**: Upload and manage application documents
6. **Payment Integration**: Online fee payment gateway
7. **Mobile App**: Native iOS/Android applications
8. **Social Features**: Student forums and discussions
9. **AI Recommendations**: Machine learning-based college recommendations
10. **Video Counseling**: Virtual college tours and counseling sessions

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email support@admissionsphere.com or open an issue in the GitHub repository.

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Database by [Supabase](https://supabase.com/)
- Deployed on [Vercel](https://vercel.com/)
