# ⚡ TaskPulse — Full-Stack Task Management Application

A secure, full-stack Task Management web application built with **Node.js/Express.js**, **MongoDB**, and **React.js (Vite + Tailwind CSS)**. Features JWT user authentication, private task workspaces, file upload attachments via Cloudinary/Multer, real-time location weather metrics via OpenWeatherMap, automated email notifications via Nodemailer, and dynamic searching, filtering, and pagination.

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js**: v18.x or v20.x+ installed
- **MongoDB**: Local MongoDB server running on `mongodb://127.0.0.1:27017` or a MongoDB Atlas Cloud URI.

---

### 1. Backend Setup & Startup

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Start the backend server in development mode
npm run dev
# (or use npm start)
```

The backend server will run at: `http://localhost:5000`

---

### 2. Frontend Setup & Startup

```bash
# Open a new terminal and navigate to frontend folder
cd frontend

# Install dependencies
npm install

# Start the frontend client
npm start
# (or use npm run dev)
```

The frontend application will launch at: `http://localhost:3000`

---

## 🔑 Demo Account

For quick testing and evaluation, click the **"Fill Quick Demo Credentials"** button on the Login page, or register a new user:
- **Email**: `demo@taskpulse.com`
- **Password**: `password123`

---

## ✨ Features Overview

### 🔒 User Authentication & Security
- **JWT Authentication**: Password hashing using `bcryptjs` and stateless Bearer token authorization.
- **Private Workspaces**: Each task belongs exclusively to the logged-in user (`req.user._id`).
- **Client Route Guards**: Protected routes automatically redirect unauthenticated users to `/login`.

### 📋 Task Management (CRUD)
- **Attributes**: Title, description, status (`PENDING`, `IN_PROGRESS`, `DONE`), priority (`LOW`, `MEDIUM`, `HIGH`), due date, location (city name), and file attachments.
- **Interactive UI**: Modal forms for creation and editing, quick status toggle switches, and detailed view modals.

### 🔍 Filtering, Sorting & Pagination
- **Filters**: Filter tasks dynamically by status (`PENDING`, `IN_PROGRESS`, `DONE`) and priority (`LOW`, `MEDIUM`, `HIGH`).
- **Date Range**: Filter tasks within custom `startDate` and `endDate` boundaries.
- **Search**: Instant text search across task title, description, and location.
- **Sorting**: Sort by creation date, due date, priority, or title in ascending/descending order.
- **Pagination**: Server-side pagination with configurable page limits (`6`, `9`, `15`, `30`).

### ☁️ Third-Party Integrations
1. **Email Notifications (Nodemailer / SMTP / Resend)**:
   - Automated task creation confirmation email sent upon task creation.
   - Automated completion notification email sent when a task status transitions to `DONE`.
2. **File Uploads (Cloudinary / Multer)**:
   - Attach reference images or documents (JPG, PNG, PDF, DOC) to tasks.
   - Cloudinary integration with local static storage fallback (`/uploads`).
3. **Live Weather Metrics (OpenWeatherMap API)**:
   - Real-time weather badge for task locations displaying temperature, weather condition icons, humidity, and wind speed. Includes fallback mock engine when offline.

---

## 🛠️ Tech Stack & Directory Structure

```
TaskManagement/
├── backend/                             # Express.js REST API
│   ├── config/                          # DB & Cloudinary configuration
│   ├── controllers/                     # Auth & Task business logic
│   ├── middleware/                      # JWT auth & error middleware
│   ├── models/                          # Mongoose User & Task schemas
│   ├── routes/                          # Express route definitions
│   ├── utils/                           # Email & Weather integration services
│   ├── .env                             # Environment configuration
│   └── server.js                        # Express server entry point
├── frontend/                            # React.js SPA Client (Vite + Tailwind)
│   ├── src/
│   │   ├── components/                  # Navbar, TaskCard, TaskModal, WeatherBadge, etc.
│   │   ├── context/                     # AuthContext provider
│   │   ├── pages/                       # LoginPage, RegisterPage, DashboardPage
│   │   └── services/                    # Axios API client & interceptors
│   ├── index.html
│   ├── tailwind.config.js
│   └── vite.config.js
└── README.md
```

---

## 📡 REST API Documentation

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Create new user account |
| `POST` | `/api/auth/login` | Public | Authenticate user & receive JWT token |
| `GET` | `/api/auth/me` | Private | Fetch authenticated user profile |
| `GET` | `/api/tasks` | Private | Fetch user tasks (with search, filters, pagination) |
| `POST` | `/api/tasks` | Private | Create a task (supports multipart file upload) |
| `GET` | `/api/tasks/:id` | Private | Fetch single task details + live weather |
| `PUT` | `/api/tasks/:id` | Private | Update task details / status (triggers completion email) |
| `DELETE`| `/api/tasks/:id` | Private | Delete a task |
| `GET` | `/api/tasks/:id/weather` | Private | Fetch live weather metrics for task location |

---

## ⚙️ Environment Variables

### Backend (`/backend/.env`)
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/taskmanagement
JWT_SECRET=super_secret_jwt_key_task_management_2026_xyz
JWT_EXPIRES_IN=7d

# Optional Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Optional OpenWeatherMap API Key
OPENWEATHER_API_KEY=

# Optional Nodemailer SMTP Credentials
EMAIL_HOST=smtp.ethereal.email
EMAIL_PORT=587
EMAIL_USER=
EMAIL_PASS=
EMAIL_FROM="Task Manager App <no-reply@taskmanager.com>"
```

### Frontend (`/frontend/.env`)
```env
VITE_API_BASE_URL=http://localhost:5000/api
```
