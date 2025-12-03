import express from "express";
import session from 'express-session'
import connectMongo from 'connect-mongo'
import cors from 'cors';
import 'dotenv/config';

import passport from "./config/passport.js";
import { port, mongoUrl, mongoDbName } from "./utils/index.js";

import { UserRoute, ProductRoute, CartRoute } from "./routes/index.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(passport.initialize());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: process.env.SESSION_SECRET,
    saveUninitialized: true,
    resave: true,
    store: connectMongo.create({ mongoUrl: mongoUrl, dbName: mongoDbName, ttl: 3600 })
}));

app.listen(port, () => console.log(`Server is listening on http://localhost:${port}`));

app.use('/api/user', UserRoute);
app.use('/api/product', ProductRoute);
app.use('/api/cart', CartRoute);

const connectToDatabase = async () => {
    try {
        const mongoose = await import('mongoose');
        await mongoose.connect(mongoUrl, { dbName: mongoDbName });
        console.log('Connected to MongoDB');
    } catch (error) {
        console.error('Error connecting to MongoDB:', error);
    }
};

await connectToDatabase();