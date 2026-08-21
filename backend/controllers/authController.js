const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

// Helper to generate JWT Token
const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'super_secret_jwt_key_task_management_2026_xyz',
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    // 1. Ensure body parser safety
    const { name, email, password } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide all required fields: name, email, password' });
    }

    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    // 2. Check Database connection state
    if (mongoose.connection.readyState !== 1) {
      console.error(`[Register Error]: Database is not connected (readyState: ${mongoose.connection.readyState})`);
      return res.status(503).json({
        message: 'Database connection is currently unavailable. Please verify MONGODB_URI configuration on Render settings and MongoDB Atlas IP access rules.',
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    // 3. Check if user exists
    const userExists = await User.findOne({ email: cleanEmail });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email address' });
    }

    // 4. Create user
    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data provided' });
    }
  } catch (error) {
    console.error('[Register Error]:', error);
    next(error);
  }
};

// @desc    Authenticate a user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide both email and password' });
    }

    // Check Database connection state
    if (mongoose.connection.readyState !== 1) {
      console.error(`[Login Error]: Database is not connected (readyState: ${mongoose.connection.readyState})`);
      return res.status(503).json({
        message: 'Database connection is currently unavailable. Please verify MONGODB_URI environment variable on Render.',
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check user
    const user = await User.findOne({ email: cleanEmail });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('[Login Error]:', error);
    next(error);
  }
};

// @desc    Get user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: 'Database connection is currently unavailable' });
    }
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    console.error('[GetMe Error]:', error);
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
};

