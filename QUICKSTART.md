# ⚡ Quick Start Guide

Get the Smart Campus Companion System running in 5 minutes!

## 🚀 Fast Setup (5 Minutes)

### 1️⃣ Install Dependencies (1 min)
```bash
npm install
```

### 2️⃣ Get Supabase Credentials (2 min)
1. Go to https://supabase.com (Sign up if needed)
2. Create new project
3. Go to Settings > API
4. Copy Project URL and Anon Key

### 3️⃣ Update Configuration (1 min)
Edit `src/supabaseClient.js`:
```javascript
const SUPABASE_URL = 'YOUR_PROJECT_URL';        // Paste here
const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY';      // Paste here
```

### 4️⃣ Setup Database (1 min)
1. Open Supabase Dashboard
2. Go to SQL Editor
3. Copy all content from `DATABASE_SETUP.sql`
4. Paste and run in SQL Editor

### 5️⃣ Create Auth Users (1 min)
In Supabase: Authentication > Users > Add User
- Email: `admin@campus.com` | Password: `admin123`
- Email: `anshika@campus.com` | Password: `anshika123`

### 6️⃣ Run Application (1 min)
```bash
npm run dev
```
Opens automatically at `http://localhost:3000`

## 🔑 Login Credentials

### Admin
- Email: `admin@campus.com`
- Password: `admin123`

### Student
- Email: `anshika@campus.com`
- Password: `anshika123`

## 📱 What You Can Do

### As Admin
✅ View dashboard with statistics
✅ Manage students (Add, Edit, Delete)
✅ Manage resources (Add, Edit, Delete)
✅ Approve/Reject bookings
✅ View all bookings

### As Student
✅ View personal dashboard
✅ Browse resources
✅ Make bookings
✅ View my bookings
✅ Edit profile
✅ Receive notifications

## 🛠️ Useful Commands

```bash
# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📚 File Locations

| File | Purpose |
|------|---------|
| `src/supabaseClient.js` | Update Supabase credentials |
| `DATABASE_SETUP.sql` | Database setup queries |
| `README.md` | Full documentation |
| `ARCHITECTURE.md` | Project structure guide |
| `CONFIGURATION.js` | Configuration help |

## ⚠️ Common Issues

### ❌ "Connection failed"
✅ Check Supabase URL and Anon Key are correct

### ❌ "Auth error"
✅ Verify users exist in Supabase Authentication

### ❌ "Table not found"
✅ Run DATABASE_SETUP.sql in Supabase SQL Editor

### ❌ "Port 3000 in use"
```bash
npm run dev -- --port 3001
```

## 🎯 Next Steps

1. **Explore the UI**
   - Login as admin and explore admin features
   - Login as student and explore student features

2. **Review Code**
   - Check `src/pages/` for page components
   - Check `src/services/api.js` for API calls
   - Check `src/styles/` for styling

3. **Customize**
   - Change colors in CSS files
   - Add your college logo
   - Modify sample data
   - Add new features

4. **Deploy**
   - Build: `npm run build`
   - Deploy to Vercel, Netlify, or Heroku
   - Update Supabase CORS settings if needed

## 📖 Full Documentation

- **README.md** - Complete setup and features
- **ARCHITECTURE.md** - Code structure and how to extend
- **DATABASE_SETUP.sql** - All SQL queries
- **CONFIGURATION.js** - Detailed configuration guide

## 💡 Pro Tips

1. Use browser DevTools (F12) to inspect elements
2. Check console for error messages
3. Use Supabase Dashboard to verify data
4. Test with different user accounts
5. Read code comments for explanation

## 🤔 Need Help?

1. Check README.md Troubleshooting section
2. Review ARCHITECTURE.md for code structure
3. Check browser console for errors
4. Check Supabase logs
5. Review code comments in source files

## ✨ Key Features

🔐 **Authentication** - Secure login system
👥 **Role-Based Access** - Different views for admin/student
📅 **Booking System** - Request and approve resource bookings
📊 **Dashboard** - Analytics and overview
🔔 **Notifications** - Real-time updates
📱 **Responsive Design** - Works on all devices
💾 **Database** - Persistent data storage

---

**You're all set! Happy coding! 🎉**

Questions? Check README.md or ARCHITECTURE.md for detailed guides.
