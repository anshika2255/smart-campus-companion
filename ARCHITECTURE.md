# Smart Campus Companion System - Architecture Guide

This guide explains the project structure, code organization, and how to extend the application.

## 📁 Directory Structure

```
src/
├── components/           # Reusable React components
│   ├── Navbar.jsx       # Navigation bar (appears on all pages when logged in)
│   └── NotificationPanel.jsx # Notification display component
│
├── pages/               # Page components (one per route)
│   ├── Login.jsx        # Login page (public)
│   ├── Register.jsx     # Registration page (public)
│   ├── AdminDashboard.jsx    # Admin overview page
│   ├── StudentDashboard.jsx   # Student overview page
│   ├── Students.jsx     # Student management (admin only)
│   ├── Resources.jsx    # Resource browsing and management
│   ├── Bookings.jsx     # Booking management (admin view)
│   ├── MyBookings.jsx   # Student's bookings and booking creation
│   └── Profile.jsx      # Student profile view/edit
│
├── services/            # API and service logic
│   ├── api.js          # All REST API calls for CRUD operations
│   └── authService.js  # Authentication and user management
│
├── styles/              # CSS files (one per component/page)
│   ├── App.css         # Global styles
│   ├── Navbar.css      # Navigation styling
│   ├── Login.css       # Auth pages styling
│   ├── Dashboard.css   # Dashboard pages styling
│   ├── Students.css    # Student management styling
│   ├── Resources.css   # Resources page styling
│   ├── Bookings.css    # Bookings page styling
│   └── Profile.css     # Profile page styling
│
├── App.jsx             # Main app component with routing
├── index.jsx           # React app entry point
└── supabaseClient.js   # Supabase configuration
```

## 🔄 Data Flow & Architecture

### Authentication Flow
```
User Input (Login) 
  ↓
Login Component 
  ↓
authService.loginUser() 
  ↓
Supabase Auth API 
  ↓
Auth Response 
  ↓
Fetch User from DB 
  ↓
Update App State (currentUser) 
  ↓
Redirect to Dashboard
```

### CRUD Operation Flow
```
User Action (Add/Edit/Delete) 
  ↓
Page Component 
  ↓
Form Validation 
  ↓
api.js Function (addStudent, updateResource, etc.) 
  ↓
Supabase REST API 
  ↓
Database Update 
  ↓
Response Handling 
  ↓
Update Component State 
  ↓
Refresh UI / Show Success Message
```

### Role-Based Access Control Flow
```
Page Request 
  ↓
Check if User Logged In (currentUser exists?) 
  ↓
Check User Role (admin vs student) 
  ↓
ProtectedRoute Component 
  ↓
Allow Access or Redirect
```

## 📝 Understanding Key Concepts

### React Components
- **Functional Components**: All components use function syntax
- **Hooks**: useState for state, useEffect for side effects
- **Props**: Data passed from parent to child components
- **JSX**: HTML-like syntax in JavaScript

Example:
```javascript
function MyComponent({ studentName }) {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    // Run when component mounts
    console.log('Component loaded');
  }, []);
  
  return <div>{studentName}: {count}</div>;
}
```

### State Management
- Use useState for component-level state
- Pass state up to parent for sharing
- Use props to pass data down
- Callback functions for parent updates

Example:
```javascript
const [bookings, setBookings] = useState([]);

// Update state
setBookings([...bookings, newBooking]);

// Pass to child
<BookingList bookings={bookings} />
```

### API Calls
- All API calls in `services/api.js`
- Use async/await pattern
- Handle errors with try/catch
- Return success/error objects

Example:
```javascript
const result = await getAllStudents();
if (result.success) {
  setStudents(result.data);
} else {
  setError(result.error);
}
```

### Form Validation
- Check required fields
- Validate email format
- Validate dates/times
- Show user-friendly errors

Example:
```javascript
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
if (!emailRegex.test(email)) {
  setError('Invalid email');
  return false;
}
```

## 🔧 How to Add New Features

### 1. Add a New Page

Step 1: Create page component in `src/pages/NewPage.jsx`
```javascript
function NewPage() {
  const [data, setData] = useState([]);
  
  useEffect(() => {
    loadData();
  }, []);
  
  const loadData = async () => {
    // Fetch data from API
  };
  
  return <div>New Page Content</div>;
}

export default NewPage;
```

Step 2: Import in `App.jsx`
```javascript
import NewPage from './pages/NewPage';
```

Step 3: Add Route in `App.jsx`
```javascript
<Route path="/new-page" element={<NewPage />} />
```

Step 4: Add Link in `Navbar.jsx`
```javascript
<Link to="/new-page">New Page</Link>
```

### 2. Add a New API Function

Step 1: Add function in `src/services/api.js`
```javascript
export const getNewData = async () => {
  try {
    const { data, error } = await supabase
      .from('table_name')
      .select('*');
    
    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
```

Step 2: Use in Component
```javascript
const result = await getNewData();
if (result.success) {
  setData(result.data);
}
```

### 3. Add a New Database Table

Step 1: Create table in Supabase SQL Editor
```sql
CREATE TABLE new_table (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

Step 2: Add RLS Policies
```sql
ALTER TABLE new_table ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Everyone can read" ON new_table
  FOR SELECT USING (true);
```

Step 3: Add API functions in `api.js`
Step 4: Use in components

### 4. Add Authentication for New Routes

Wrap component in ProtectedRoute:
```javascript
<Route
  path="/protected"
  element={
    <ProtectedRoute requiredRole="admin">
      <ProtectedPage />
    </ProtectedRoute>
  }
/>
```

## 🎨 CSS Styling Guide

### File Organization
- Global styles: `App.css`
- Component styles: `ComponentName.css`
- One CSS file per main component/page

### Naming Conventions
- Use descriptive class names
- Follow BEM naming (Block, Element, Modifier)
- Example: `.button-primary`, `.card-header`

### Colors Used
- Primary: `#667eea` (purple-blue)
- Secondary: `#764ba2` (purple)
- Success: `#28a745` (green)
- Danger: `#dc3545` (red)
- Warning: `#ffc107` (yellow)

### Responsive Design
- Mobile-first approach
- Breakpoints: 480px, 768px, 1024px
- Use media queries for larger screens

## 🧪 Testing Tips

### Manual Testing Checklist
- [ ] Create new account
- [ ] Login with credentials
- [ ] Navigate all pages
- [ ] Add/Edit/Delete operations
- [ ] Search functionality
- [ ] Booking operations
- [ ] Status updates
- [ ] Logout functionality

### Debug Checklist
- [ ] Check browser console for errors
- [ ] Check network requests in DevTools
- [ ] Check Supabase logs
- [ ] Verify database data in Supabase
- [ ] Test with different user roles

## 📚 Key Files Explained

### supabaseClient.js
- Initializes Supabase connection
- Exports supabase instance
- Contains API credentials

### authService.js
- User registration
- User login/logout
- Auth state management
- Auth listeners

### api.js
- All CRUD operations
- Students, Resources, Bookings, Notifications
- Error handling
- Data validation

### App.jsx
- Main routing logic
- User state management
- Protected routes
- Auth state listening

## 🔐 Security Considerations

### Frontend Security
- Validate all inputs
- Sanitize user data
- Use HTTPS in production
- Don't store sensitive data in localStorage

### Backend Security (Supabase)
- Enable RLS on all tables
- Use proper RLS policies
- Validate on backend
- Use Anon Key for frontend (not Service Key)

### Authentication Security
- Require strong passwords
- Hash passwords (Supabase handles this)
- Use secure session tokens
- Implement logout

## 🚀 Performance Optimization

### Code Optimization
- Avoid unnecessary re-renders
- Use useCallback for callbacks
- Lazy load components if needed
- Optimize API calls

### Database Optimization
- Add indexes on frequently queried columns
- Use proper joins
- Limit result sets
- Avoid N+1 queries

## 📖 Code Comments Best Practices

Good comments explain:
- What the code does
- Why it does it that way
- Complex logic
- Important assumptions

Bad comments:
- State obvious facts
- Repeat variable names
- Restate code logic

## 🤝 Contribution Guidelines

When extending the project:
1. Follow existing code style
2. Add comments explaining code
3. Keep functions focused and small
4. Test before submitting
5. Update documentation

---

**Happy Learning and Building! 🎓**
