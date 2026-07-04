import mongoose from 'mongoose';

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('MONGO_URI is required');
    }
    console.warn('MONGO_URI is not set. API started without a database connection.');
    return false;
  }

  mongoose.set('strictQuery', true);
  mongoose.set('bufferCommands', false);

  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000
    });
    console.log('MongoDB connected');
    return true;
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw error;
    console.warn(`MongoDB unavailable: ${error.message}`);
    console.warn('API started in degraded dev mode. Start MongoDB or set MongoDB Atlas MONGO_URI to enable data routes.');
    return false;
  }
};

export default connectDB;
