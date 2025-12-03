import 'dotenv/config';

export const port = process.env.APP_PORT || 5000;
export const jwtSecret = process.env.JWT_SECRET || 'your_jwt_secret';
export const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017';
export const mongoDbName = process.env.MONGO_DB_NAME || 'mydatabase';