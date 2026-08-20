const mongoose = require('mongoose');

const connectDB = async () => {
  const primaryUrl = process.env.MONGO_URI;
  const fallbackUrl = 'mongodb://127.0.0.1:27017/taskmanagement';

  if (primaryUrl) {
    try {
      console.log(`[Database] Attempting connection to MONGO_URI...`);
      const conn = await mongoose.connect(primaryUrl, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
      return;
    } catch (error) {
      console.warn(`[Database Warning] Primary MONGO_URI connection failed: ${error.message}`);
      console.log(`[Database] Attempting fallback connection to local MongoDB at ${fallbackUrl}...`);
    }
  }

  try {
    const conn = await mongoose.connect(fallbackUrl, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[Database] Local MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[Database Error] Failed to connect to MongoDB: ${error.message}`);
    console.error(`[Database Help] Make sure MongoDB service is running locally on port 27017`);
  }
};

module.exports = connectDB;
