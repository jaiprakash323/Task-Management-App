const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static directory for local upload fallback
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Root & Health check endpoints (compatible with Render health checks)
app.get('/', (req, res) => {
  res.json({ status: 'OK', message: 'Task Management API is running' });
});

app.head('/', (req, res) => {
  res.status(200).end();
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Task Management API is running smoothly' });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Error Handling Middlewares
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`[Server] Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
