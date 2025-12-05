import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';

import authRoutes from './routes/auth';
import userRoutes from './routes/user';
import childRoutes from './routes/child';
import examRoutes from './routes/exam';
import gameRoutes from './routes/game';
import { prisma } from './lib/prisma';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Socket.io connection
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Make io available to routes
app.set('io', io);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/children', childRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/games', gameRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Educational Platform API' });
});

// Connect to database and start server
async function main() {
  try {
    // Test Prisma connection
    await prisma.$connect();
    console.log('✅ Connected to database via Prisma');
    
    // Test a simple query (MongoDB doesn't support $queryRaw, so we'll just count users)
    await prisma.user.count();
    console.log('✅ Database connection verified');
    
    httpServer.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
      console.log(`📡 API available at http://localhost:${PORT}/api`);
    });
  } catch (error: any) {
    console.error('❌ Database connection error:', error.message);
    console.error('💡 Make sure MongoDB is running and DATABASE_URL is correct in .env');
    console.error('💡 DATABASE_URL should be: mongodb://localhost:27017/educational-platform');
    // Don't exit - allow server to start but log the error
    httpServer.listen(PORT, () => {
      console.log(`⚠️  Server running on port ${PORT} but database connection failed`);
      console.log(`📡 API available at http://localhost:${PORT}/api`);
    });
  }
}

main();

// Graceful shutdown
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});

export default app;

