import mongoose from 'mongoose';

const connectDB = async () => {
  const mongoUri = process.env.MONGODBATLAS;

  if (!mongoUri) {
    throw new Error('Thiếu biến môi trường MONGODBATLAS trong file .env');
  }

  await mongoose.connect(mongoUri);

  console.log(`[DB] Connected MongoDB (${mongoose.connection.name})`.green);
};

export default connectDB;
