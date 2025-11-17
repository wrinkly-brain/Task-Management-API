import express from 'express';
import dotenv from 'dotenv'
import { morganMiddleware, requestLogger } from './middleware/logger';
import { errorHandler } from './middleware/errorHandler';
import { PrismaClient } from '../generated/prisma';
import { limiter } from './middleware/rateLimiter';
import helmet from 'helmet'
import authRoutes from './routes/authRoutes';
import taskRoutes from './routes/taskRoutes';
import userRoutes from './routes/userRoutes';
import { redisClient } from './utils/redisClient';
import { swaggerSpec } from './utils/swagger';
import swaggerUi from 'swagger-ui-express'
import { prisma } from './utils/prisma';

dotenv.config();

const app = express();
const PORT = process.env.PORT;

redisClient.connect();

// Close connections on shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  await redisClient.quit();
  process.exit();
});

// Middleware
app.use(express.json());
app.use(requestLogger);
app.use(morganMiddleware);
app.use(limiter);
app.use(helmet());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/users', userRoutes);

// Swagger Docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
});

app.use(errorHandler);

// Start Server
app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
});