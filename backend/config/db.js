const mongoose = require('mongoose');
const dns = require('dns');

// Set reliable public DNS servers to resolve MongoDB Atlas SRV records
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (dnsErr) {
  // Ignore if environment does not allow setting custom DNS
}

const connectDB = async () => {
  const primaryUrl = process.env.MONGO_URI;
  const fallbackUrl = 'mongodb://127.0.0.1:27017/taskmanagement';
  const isProduction = process.env.NODE_ENV === 'production' || process.env.RENDER === 'true';

  if (primaryUrl) {
    try {
      console.log(`[Database] Attempting connection to MONGO_URI...`);
      const conn = await mongoose.connect(primaryUrl, {
        serverSelectionTimeoutMS: 10000,
      });
      console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
      return;
    } catch (error) {
      console.error(`[Database Error] Primary MONGO_URI connection failed: ${error.message}`);
      if (isProduction) {
        console.error(
          `[Database Error] Production/Render connection to MONGO_URI failed.\n` +
          `Checklist for Render:\n` +
          `1. Ensure MONGO_URI is set under Render Dashboard -> Environment.\n` +
          `2. Whitelist 0.0.0.0/0 in MongoDB Atlas -> Network Access.\n` +
          `3. Verify database username and password in connection string.`
        );
        return;
      }
      console.log(`[Database] Attempting fallback connection to local MongoDB at ${fallbackUrl}...`);
    }
  } else {
    console.warn(`[Database Warning] MONGO_URI is missing in environment variables.`);
    if (isProduction) {
      console.error(
        `[Database Error] MONGO_URI environment variable is missing on Render!\n` +
        `Go to Render Dashboard -> Service Settings -> Environment -> Add MONGO_URI.`
      );
      return;
    }
  }

  // Local development fallback only
  try {
    const conn = await mongoose.connect(fallbackUrl, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[Database] Local MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[Database Error] Failed to connect to local MongoDB: ${error.message}`);
    console.error(`[Database Help] Ensure MongoDB is running locally or set MONGO_URI in backend/.env`);
  }
};

module.exports = connectDB;
