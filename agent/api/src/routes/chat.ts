import { Router, type Router as RouterType } from 'express';
import type { AgentService } from '../services/agent-service.js';
import { asyncHandler } from '../utils/async-handler.js';

export const createChatRouter = (agentService: AgentService): RouterType => {
  const router = Router();

  /**
   * POST /api/chat/message
   * Send a message to the agent
   */
  router.post('/message', asyncHandler(async (req, res) => {
    const { userId, message } = req.body;

    if (!userId || !message) {
      return res.status(400).json({
        error: 'userId and message are required',
      });
    }

    const response = await agentService.processMessage(userId, message);

    return res.json({
      success: true,
      response,
    });
  }));

  /**
   * GET /api/chat/history/:userId
   * Get conversation history for a user
   */
  router.get('/history/:userId', asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const history = await agentService.getConversationHistory(userId);

    return res.json({
      success: true,
      ...history,
    });
  }));

  /**
   * POST /api/chat/reset
   * Reset conversation for a user
   */
  router.post('/reset', asyncHandler(async (req, res) => {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        error: 'userId is required',
      });
    }

    await agentService.resetConversation(userId);

    return res.json({
      success: true,
      message: 'Conversation reset successfully',
    });
  }));

  /**
   * GET /api/chat/lead/:userId
   * Get lead data for a user
   */
  router.get('/lead/:userId', asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const data = await agentService.getLeadData(userId);

    return res.json({
      success: true,
      ...data,
    });
  }));

  return router;
};
