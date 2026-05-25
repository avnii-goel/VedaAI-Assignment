import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import { connectDB } from './config/db';
import redis from './config/redis';
import routes from './routes';
import { errorHandler } from './middleware/errorHandler';
// Bull Board imports
import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { ExpressAdapter } from '@bull-board/express';
import { assessmentQueue } from './queues/assessmentQueue';
import './workers/assessmentWorker';

// Load env vars
dotenv.config();

const app = express();
app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "https://veda-ai-assignment-rose.vercel.app",
    ],
    credentials: true,
  })
);
app.use(helmet());
app.use(express.json());

// Bull Board setup
const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath('/admin/queues');
createBullBoard({
  queues: [new BullMQAdapter(assessmentQueue)],
  serverAdapter,
});
app.use('/admin/queues', serverAdapter.getRouter());

// Connect to MongoDB
connectDB();

// Attach HTTP server
const server = createServer(app);

// Attach WebSocket server
const wss = new WebSocketServer({ server });
wss.on('connection', (ws) => {
  ws.send('WebSocket connection established');
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// API routes
app.use('/api', routes);

// Error handler middleware
app.use(errorHandler);

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
