# Admission Sphere - Quick Start (5 Minutes)

Get Admission Sphere running in 5 minutes with your Supabase account already set up.

## Prerequisites

- Supabase project created with credentials
- Node.js 18+ installed
- pnpm, npm, or yarn

## Step 1: Environment Setup (1 min)

```bash
# Copy environment template
cp .env.example .env.local

# Edit .env.local with your Supabase credentials
# Add these 3 essential variables:
# NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
# NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
# SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

## Step 2: Database Setup (2 min)

### Quick Option: Using Supabase SQL Editor

1. Go to Supabase Dashboard → SQL Editor
2. Click "New Query"
3. Copy-paste entire content of `scripts/01_create_schema.sql`
4. Click "Run"
5. Wait for completion (green checkmarks)

Done! Your database schema is ready.

## Step 3: Install & Run (2 min)

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev
```

Open http://localhost:3000 in your browser.

## Step 4: Seed Database (Optional but Recommended)

In a new terminal:

```bash
curl -X POST http://localhost:3000/api/admin/seed \
  -H "Authorization: Bearer admin-secret-key" \
  -H "Content-Type: application/json"
```

Response (if successful):
```json
{
  "success": true,
  "data": {
    "colleges": 20,
    "courses": 240,
    "exams": 25
  }
}
```

## That's It!

You now have a fully functional college admission platform with:

- 20 colleges with placement data
- 240+ courses across 6 streams
- 25 entrance exams
- Full search and filtering
- User authentication
- Application tracking
- Bookmark system

## Test It Out

1. **Homepage**: View landing page with stats
2. **Create Account**: Sign up with any email
3. **Browse Colleges**: Click "Colleges" → See 20 colleges
4. **Filter**: Select a state to filter
5. **View Details**: Click any college to see courses
6. **Save College**: Click heart to bookmark
7. **Dashboard**: View saved colleges and applications
8. **Explore Exams**: Click "Exams" to see 25 entrance exams
9. **Browse Courses**: Click "Courses" to explore 240+ programs

## Key Routes

| Route | Purpose |
|-------|---------|
| `/` | Landing page |
| `/colleges` | Browse colleges with filters |
| `/colleges/[id]` | College detail & courses |
| `/courses` | Browse all courses |
| `/exams` | Browse entrance exams |
| `/auth/signin` | Sign in page |
| `/auth/signup` | Sign up page |
| `/dashboard` | Your applications & saves |

## Useful Commands

```bash
# Development
pnpm dev

# Build for production
pnpm build

# Run production build locally
pnpm start

# Type checking
pnpm tsc --noEmit

# Linting
pnpm lint
```

## Troubleshooting

### "SUPABASE_URL is not set"
→ Check `.env.local` has `NEXT_PUBLIC_SUPABASE_URL`

### "No data in tables"
→ Run the seed API: `curl -X POST http://localhost:3000/api/admin/seed ...`

### "Cannot connect to Supabase"
→ Verify credentials in `.env.local` are correct

### Port 3000 already in use
→ Use `pnpm dev -- -p 3001` to use different port

## What's Included

```
✅ Complete database schema (10 tables)
✅ 20 colleges with real data
✅ 240+ courses across all streams
✅ 25 entrance exams
✅ User authentication
✅ Application tracking
✅ Bookmark/save system
✅ Advanced search & filtering
✅ Responsive design
✅ API endpoints
✅ Full documentation
```

## Next Steps

1. **Customize**: Edit college data, add more exams
2. **Deploy**: Push to GitHub, connect to Vercel
3. **Extend**: Add payment, notifications, chat
4. **Scale**: Database can handle millions of records

## Documentation

- **README.md**: Complete feature documentation
- **SETUP.md**: Detailed setup instructions
- **PROJECT_SUMMARY.md**: Technical overview
- **Code comments**: Throughout the codebase

## Need Help?

1. Check troubleshooting above
2. Review SETUP.md for detailed instructions
3. Check browser console (F12) for errors
4. Review server logs in terminal

---

**You're all set!** Start exploring Admission Sphere at http://localhost:3000
