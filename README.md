# 🏫 Smart Campus Companion

A web-based campus resource management system developed using **React.js, Supabase, and PostgreSQL**.

The system helps students book campus resources such as laboratories, seminar halls, classrooms, and discussion rooms. Administrators can manage resources, review booking requests, and approve or reject bookings through a dedicated admin dashboard.

---

## 🚀 Features

### Student Module

* User Registration and Login
* View and Update Profile
* Browse Available Resources
* Search Resources
* Create Booking Requests
* View Booking History
* Track Booking Status (Pending, Approved, Rejected)
* Receive Notifications for Booking Updates
* Student Dashboard Overview

### Admin Module

* Secure Admin Login
* View All Students
* Manage Resources (Add, Edit, Delete)
* View All Bookings
* Approve or Reject Booking Requests
* Dashboard Analytics and Statistics
* Monitor Resource Utilization

### Additional Features

* Role-Based Access Control (Admin / Student)
* Notification System
* Responsive User Interface
* Database Persistence with Supabase
* Real-Time Booking Status Updates

---

## 🛠️ Technology Stack

### Frontend

* React.js
* JavaScript (ES6+)
* React Router
* Vite

### Backend & Database

* Supabase
* PostgreSQL

### Styling

* CSS3
* Responsive Design

---

## 🗄️ Database Design

The application uses the following database tables:

### Users

Stores student and administrator information.

### Resources

Stores campus resources available for booking.

### Bookings

Stores booking requests along with date, time, and status.

### Notifications

Stores notifications sent to students regarding booking updates.

---

## 📌 System Workflow

1. Student registers and logs into the system.
2. Student browses available resources.
3. Student submits a booking request.
4. Admin reviews the request.
5. Admin approves or rejects the booking.
6. Student receives a notification regarding the booking status.
7. Booking history is updated automatically.

---

## 📊 Key Functionalities Implemented

### Authentication

* Login and Registration
* Session Management
* Role-Based Authorization

### Resource Management

* Add Resources
* Edit Resources
* Delete Resources
* Search Resources

### Booking Management

* Create Booking Requests
* View Booking Details
* Status Tracking
* Approval/Rejection Workflow

### Notifications

* Booking Submission Notifications
* Booking Approval Notifications
* Booking Rejection Notifications

---

## 📷 Application Screenshots

### Login Page

(Add Screenshot Here)

### Student Dashboard

(Add Screenshot Here)

### Admin Dashboard

(Add Screenshot Here)

### Resource Management

(Add Screenshot Here)

### Booking Management

(Add Screenshot Here)

---

## ⚙️ Installation & Setup

### Clone Repository

```bash
git clone https://github.com/yourusername/smart-campus-companion.git
cd smart-campus-companion
```

### Install Dependencies

```bash
npm install
```

### Configure Environment Variables

Create a `.env` file and add:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Run Development Server

```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

---

## 🎯 Learning Outcomes

Through this project, I gained practical experience in:

* Frontend Development using React.js
* Component-Based Architecture
* State Management using React Hooks
* Database Design using PostgreSQL
* Backend Integration with Supabase
* Authentication and Authorization
* CRUD Operations
* Responsive UI Design
* Debugging and Testing
* Full-Stack Application Development

---

## 🔮 Future Enhancements

* Email Notifications
* Resource Availability Calendar
* Booking Conflict Detection
* Advanced Analytics Dashboard
* Export Reports
* Mobile Application Support

---

## 👩‍💻 Author

**Anshika Somani**

B.Tech Student | Full Stack Development Enthusiast

---

