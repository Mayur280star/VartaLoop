// config/db.js
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Modern connection (Mongoose 6+ automatically uses correct settings)
    const conn = await mongoose.connect(process.env.MONGO_URI);

    // Enable debug mode in development
    if (process.env.NODE_ENV === 'development') {
      mongoose.set('debug', true); // Logs Mongo queries in dev mode
    }

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`MongoDB connection error: ${err.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
