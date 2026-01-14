import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createAgentService } from './services/agent-service.js';
import { createChatRouter } from './routes/chat.js';

/**
 * Main entry point for API Server
 */
const main = async () => {
  const port = process.env['PORT'] || 3001;

  console.log('🚀 Starting Sales Agent API Server...');

  // Initialize services
  const agentService = createAgentService();
  console.log('✅ Agent service initialized');

  // Initialize Express app
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Routes
  app.use('/api/chat', createChatRouter(agentService));

  // Error handler
  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
      error: 'Internal server error',
      details: err.message,
    });
  });

  // Start server
  app.listen(port, () => {
    console.log(`✅ API Server running on http://localhost:${port}`);
    console.log(`💬 Ready to accept requests...`);
  });
};

// Run main function
main().catch((error) => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});
