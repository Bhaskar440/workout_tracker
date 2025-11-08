import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';

// 🟢 Import routes using ESM syntax
import authRoutes from './routes/auth.js';
import workoutRoutes from './routes/workouts.js';

dotenv.config();
connectDB();

const app = express();

app.use(cors());
app.use(express.json());

// 🟢 Use the imported routers
app.use('/api/auth', authRoutes);
app.use('/api/workouts', workoutRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
