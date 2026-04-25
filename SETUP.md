# Setup Guide - Admission Sphere

Complete step-by-step guide to set up Admission Sphere from scratch.

## Prerequisites

- Supabase account (free tier is sufficient)
- Node.js 18 or higher
- pnpm, npm, or yarn package manager
- Git (optional, for version control)

## Step 1: Supabase Project Setup

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Enter project details:
   - **Project name**: admission-sphere (or your choice)
   - **Database password**: Create a strong password (save it!)
   - **Region**: Choose closest to your location
4. Click "Create new project" and wait for it to initialize

5. Once initialized, go to **Project Settings** → **API**
6. Copy these credentials (you'll need them):
   - **Project URL** (NEXT_PUBLIC_SUPABASE_URL)
   - **anon public key** (NEXT_PUBLIC_SUPABASE_ANON_KEY)
   - **service_role key** (SUPABASE_SERVICE_ROLE_KEY)

## Step 2: Clone and Setup Repository

```bash
# Clone the repository
git clone <repository-url>
cd admission-sphere

# Install dependencies
pnpm install
```

## Step 3: Environment Variables

1. Create `.env.local` file in project root:

```bash
cp .env.example .env.local
```

2. Edit `.env.local` and add your Supabase credentials:

```env
# From Supabase Dashboard
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...

# Database URLs (optional, for direct access)
POSTGRES_URL=postgresql://postgres:password@db.xxx.supabase.co:5432/postgres
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_password
POSTGRES_HOST=db.xxx.supabase.co
POSTGRES_DATABASE=postgres

# Admin secret for seed endpoint
ADMIN_SECRET=your-admin-secret-key

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

## Step 4: Create Database Schema

### Option A: Using Supabase SQL Editor (Recommended for beginners)

1. Go to Supabase Dashboard → **SQL Editor**
2. Click **New Query**
3. Copy the entire content from `scripts/01_create_schema.sql`
4. Paste into the SQL editor
5. Click **Run**
6. Wait for execution to complete (should see green checkmarks)

### Option B: Using SQL File Upload

1. Go to Supabase Dashboard → **SQL Editor**
2. Click **New Query**
3. Paste SQL from `scripts/01_create_schema.sql`
4. Execute

### Option C: Using psql (Advanced)

```bash
psql $POSTGRES_URL < scripts/01_create_schema.sql
```

## Step 5: Seed Database

### Option A: Using API Endpoint (Easiest)

1. Start the development server:
```bash
pnpm dev
```

2. In another terminal, seed the database:
```bash
curl -X POST http://localhost:3000/api/admin/seed \
  -H "Authorization: Bearer your-admin-secret-key" \
  -H "Content-Type: application/json"
```

3. You should see:
```json
{
  "success": true,
  "message": "Database seeded successfully",
  "data": {
    "colleges": 20,
    "courses": 240,
    "exams": 25
  }
}
```

### Option B: Using Python Script (Manual)

```bash
# Install dependencies
cd scripts
pip install psycopg2-binary

# Set environment variables
export POSTGRES_URL="postgresql://postgres:password@db.xxx.supabase.co:5432/postgres"
export POSTGRES_USER=postgres
export POSTGRES_PASSWORD=your_password
export POSTGRES_HOST=db.xxx.supabase.co
export POSTGRES_DATABASE=postgres

# Run the seeding script
python 02_seed_data.py
```

## Step 6: Verify Database Setup

1. Go to Supabase Dashboard → **Table Editor**
2. You should see these tables:
   - users
   - colleges
   - courses
   - exams
   - exam_colleges
   - course_exams
   - applications
   - saved_items
   - notifications
   - search_logs

3. Click on "colleges" table and verify you see ~20 colleges with data

## Step 7: Start Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Step 8: Test the Application

### Create a Test Account
1. Go to [http://localhost:3000](http://localhost:3000)
2. Click "Get Started"
3. Fill in sign-up form with:
   - Email: test@example.com
   - Password: TestPassword123
   - Name: Test User

### Verify Features
1. **Browse Colleges**: Click on "Colleges" in navbar
2. **Filter**: Select a state from the filter dropdown
3. **View Details**: Click on any college card
4. **Save College**: Click the heart icon
5. **Dashboard**: Click "Dashboard" to see saved items
6. **Explore Exams**: Click "Exams" tab
7. **Browse Courses**: Click "Courses" tab

## Data Summary

The application comes pre-populated with:

### Colleges (20)
- IIT Bombay, Delhi, Madras, Kanpur, Kharagpur
- NIT Trichy, Surathkal
- BITS Pilani
- VIT Vellore, Manipal University
- Delhi University, Mumbai University
- And 8 more top institutions

### Courses (240+)
- Engineering: CSE, IT, Mechanical, Civil, Electronics, Electrical (120 total)
- Management: BBA, MBA, Commerce (60 total)
- Arts: English, History, Economics, MA programs (48 total)
- Science: Physics, Chemistry, Math, Life Sciences (48 total)

### Entrance Exams (25)
- JEE Main, Advanced
- NEET
- BITSAT, VITEEE, GATE
- CAT, XAT, MAT, SNAP
- CLAT, AILET
- State-level exams
- And more...

## Troubleshooting

### Issue: "SUPABASE_URL is not set"
**Solution**: Check your `.env.local` file has `NEXT_PUBLIC_SUPABASE_URL`

### Issue: "Relation 'colleges' does not exist"
**Solution**: The schema SQL didn't execute. Go back to Step 4 and verify all SQL ran successfully.

### Issue: "No data in tables"
**Solution**: Run the seed API endpoint again from Step 5.

### Issue: "Cannot connect to database"
**Solution**: 
- Verify Supabase project is running
- Check DATABASE_URL is correct
- Verify IP whitelist in Supabase (should be open for local dev)

### Issue: "500 error when seeding"
**Solution**:
- Check admin secret matches in API header
- Verify SUPABASE_SERVICE_ROLE_KEY is set
- Check browser console for specific error

## Next Steps

1. **Customize Data**: Edit the seed API to add your own colleges/exams
2. **Deploy**: Follow deployment guide in README.md
3. **Extend Features**: Add more features using the API routes as templates
4. **Styling**: Customize colors in `tailwind.config.ts` and `app/globals.css`

## Database Maintenance

### Backing up data
```bash
pg_dump $POSTGRES_URL > backup.sql
```

### Resetting database
```sql
-- Drop all tables (caution!)
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;

-- Then re-run Step 4 to recreate schema
```

### Adding more data
Edit the seed API in `app/api/admin/seed/route.ts` and add more colleges/courses/exams.

## Support

If you encounter issues:
1. Check browser console (F12 → Console tab)
2. Check server terminal for errors
3. Verify all environment variables are set
4. Check Supabase dashboard for SQL errors
5. Review the README.md for more details

## Performance Tips

1. **Indexing**: The schema includes all necessary indexes
2. **Pagination**: API routes limit results to 50-200 records
3. **Caching**: Supabase handles query caching automatically
4. **Images**: Use optimized image sizes for faster loading

## Security Notes

1. **Service Role Key**: Keep SUPABASE_SERVICE_ROLE_KEY private (never commit)
2. **Admin Secret**: Change ADMIN_SECRET in production
3. **RLS Policies**: Database has Row-Level Security enabled
4. **Rate Limiting**: Implement rate limiting before production
5. **CORS**: Update CORS settings in production environment

Congratulations! Your Admission Sphere instance is now ready to use.
