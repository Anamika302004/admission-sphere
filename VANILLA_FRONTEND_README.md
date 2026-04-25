# Admission Sphere - Vanilla Frontend

A complete vanilla HTML/CSS/JavaScript frontend for the Admission Sphere college admission platform. This frontend communicates with the Next.js backend API and Supabase database.

## Project Structure

```
public/
├── index.html              # Landing page
├── colleges.html           # Colleges discovery page
├── courses.html            # Courses discovery page
├── exams.html              # Exams listing page
├── signin.html             # Sign in page
├── signup.html             # Sign up page
├── dashboard.html          # User dashboard
├── css/
│   ├── main.css           # Global styles
│   ├── landing.css        # Landing page styles
│   ├── colleges.css       # Colleges/courses/exams pages styles
│   ├── auth.css           # Authentication pages styles
│   └── dashboard.css      # Dashboard styles
└── js/
    ├── main.js            # Global utilities and navigation
    ├── landing.js         # Landing page functionality
    ├── colleges.js        # Colleges page functionality
    ├── courses.js         # Courses page functionality
    ├── exams.js           # Exams page functionality
    ├── auth.js            # Authentication functionality
    └── dashboard.js       # Dashboard functionality
```

## Pages Overview

### 1. Landing Page (index.html)
- Hero section with search functionality
- Feature highlights (6 main features)
- Statistics section
- Call-to-action for signup

**Key Features:**
- Responsive design
- Global search bar
- Navigation to all pages

### 2. Colleges Page (colleges.html)
- Browse 1000+ colleges
- Advanced filtering (state, rating, premier colleges)
- Sort by rating, name, placements
- Save colleges functionality
- Real-time search

**Filters:**
- Search by college name
- Filter by state
- Filter by rating (4.5+, 4+, 3.5+, 3+)
- Premier colleges toggle

### 3. Courses Page (courses.html)
- Explore 240+ courses
- Filter by stream (Engineering, Management, Science, etc.)
- Filter by level (Bachelor's, Master's, Diploma)
- Sort by name, stream, level
- Save courses

**Streams:**
- Engineering
- Management
- Science
- Commerce
- Arts
- Law

### 4. Exams Page (exams.html)
- 25+ entrance exams
- Filter by stream and type
- View exam dates and deadlines
- Set reminders for exams
- Days left indicator

**Exam Types:**
- National Level
- State Level
- University Level

### 5. Authentication Pages
- **Sign Up (signup.html):** Create new account with email and password
- **Sign In (signin.html):** Login with credentials

**Features:**
- Email validation
- Password strength checking
- Remember me option
- Form error handling

### 6. Dashboard (dashboard.html)
- **My Applications:** Track application status
- **Saved Colleges:** View bookmarked colleges
- **My Profile:** Edit personal information
- **Settings:** Notification preferences and account settings

## API Integration

All pages communicate with the backend API at `/api/`:

```javascript
// API Endpoints
GET    /api/colleges          # Fetch colleges
GET    /api/courses           # Fetch courses
GET    /api/exams             # Fetch exams
POST   /api/applications      # Create application
GET    /api/applications      # Get user applications
POST   /auth/signin           # User login
POST   /auth/signup           # User signup
```

## JavaScript Classes

### Utils (main.js)
- `apiCall()` - Make API requests
- `showAlert()` - Display notifications
- `formatDate()` - Format dates
- `getAuthToken()` - Get stored auth token
- `isLoggedIn()` - Check login status
- `redirectToLogin()` - Redirect to signin

### Navigation (main.js)
- Hamburger menu toggle
- Mobile responsive navigation
- Auto-update auth links based on login status

### LandingPage (landing.js)
- Search functionality
- Redirect to colleges search

### CollegesPage (colleges.js)
- Fetch colleges from API
- Apply filters and sorting
- Render college cards
- Save college functionality

### CoursesPage (courses.js)
- Fetch courses from API
- Filter by stream and level
- Sort courses
- Render course listings

### ExamsPage (exams.js)
- Fetch exams from API
- Show exam dates and deadlines
- Days left calculation
- Set exam reminders

### AuthPage (auth.js)
- Handle signup/signin forms
- Form validation
- Authentication logic
- Store auth token

### DashboardPage (dashboard.js)
- Tab switching
- Load user applications
- Load saved colleges
- Profile management
- Logout functionality

## CSS Design System

### Color Palette
- **Primary:** #e74c3c (Red-orange)
- **Primary Dark:** #c0392b
- **Text Dark:** #2c3e50
- **Text Light:** #7f8c8d
- **Background Light:** #f8f9fa
- **Background White:** #ffffff
- **Border:** #ecf0f1

### Typography
- Font Family: System fonts (-apple-system, Segoe UI, Roboto)
- Headings: Bold (600 weight)
- Line Height: 1.6

### Responsive Breakpoints
- Desktop: > 1024px
- Tablet: 768px - 1024px
- Mobile: < 768px

## Getting Started

### 1. Development
The vanilla frontend runs directly in the browser. No build process needed!

```bash
# Simply open in a browser
http://localhost:3000/index.html

# Or with live server
npx live-server public/
```

### 2. Configuration
Update the API base URL in `/js/main.js`:

```javascript
const API_BASE = '/api';  // Change if API is on different domain
```

### 3. Local Storage
The app stores:
- `auth_token` - JWT authentication token
- `user_data` - User profile information

```javascript
localStorage.setItem('auth_token', token);
localStorage.getItem('user_data');
```

## Features

### Authentication
- User signup with validation
- User signin with credentials
- Token-based authentication
- Protected dashboard (redirects if not logged in)
- Logout functionality

### College Discovery
- Search by name/location
- Filter by state and rating
- Sort by multiple criteria
- View detailed college info
- Save colleges for later

### Course Exploration
- 240+ courses database
- Filter by stream and level
- View course details
- Save to compare later

### Exam Tracking
- 25+ entrance exams
- Exam dates and deadlines
- Days left counter
- Set reminders
- Filter by type

### User Dashboard
- Application tracking
- Saved colleges management
- Profile editing
- Notification settings
- Account management

## Event Listeners

The app uses event delegation for dynamic content:

```javascript
// Form submission
form.addEventListener('submit', handler);

// Filter changes
select.addEventListener('change', handler);

// Tab navigation
link.addEventListener('click', handler);

// Button clicks
button.addEventListener('click', handler);
```

## Error Handling

All API calls include try-catch error handling:

```javascript
try {
    const data = await Utils.apiCall('/endpoint');
    // Process data
} catch (error) {
    console.error('[v0] Error:', error);
    Utils.showAlert('Error message', 'error');
}
```

## Mobile Responsive

All pages are fully responsive:
- Hamburger menu on mobile
- Stacked layout on tablets
- Flexible grid layouts
- Touch-friendly buttons
- Readable text sizes

## Performance Optimizations

- Minimal CSS (only 1200 lines total)
- Efficient JavaScript (modular classes)
- Lazy loading of content
- Single page navigation
- CSS animations for smooth UX

## Browser Support

Works on all modern browsers:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Deployment

### To Vercel:
1. Create Next.js app with vanilla frontend
2. Deploy `public/` folder as static
3. Backend API routes handle `/api/*` calls

### To Static Host:
1. Copy `public/` folder to web server
2. Update API_BASE in main.js to point to API
3. Deploy to GitHub Pages, Netlify, Vercel, etc.

## Troubleshooting

### API calls failing?
- Check API_BASE URL in main.js
- Verify CORS headers in backend
- Check browser console for errors

### Auth not working?
- Ensure auth token is stored in localStorage
- Check login endpoint response
- Verify token is sent in API headers

### Styles not loading?
- Check CSS file paths are relative to HTML file
- Clear browser cache (Ctrl+Shift+Delete)
- Check browser console for 404 errors

## Future Enhancements

- [ ] Dark mode theme
- [ ] Real-time notifications
- [ ] Advanced filtering with multiple selections
- [ ] College comparison tool
- [ ] Progress tracking
- [ ] Personalized recommendations
- [ ] Email notifications
- [ ] Social sharing features

## License

MIT License - feel free to use and modify

## Support

For issues or questions, please contact: support@admissionsphere.com
