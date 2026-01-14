import { Router, type Router as RouterType } from 'express';
import type { AgentService } from '../services/agent-service.js';

export const createChatRouter = (agentService: AgentService): RouterType => {
  const router = Router();

  /**
   * POST /api/chat/message
   * Send a message to the agent
   */
  router.post('/message', async (req, res) => {
    try {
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
    } catch (error) {
      console.error('Error processing message:', error);
      return res.status(500).json({
        error: 'Failed to process message',
        details: error instanceof Error ? error.message : String(error),
      });
    }
  });

  /**
   * GET /api/chat/history/:userId
   * Get conversation history for a user
   */
  router.get('/history/:userId', async (req, res) => {
    try {
      const { userId } = req.params;

      const history = await agentService.getConversationHistory(userId);

      return res.json({
        success: true,
        ...history,
      });
    } catch (error) {
      console.error('Error getting history:', error);
      return res.status(500).json({
        error: 'Failed to get conversation history',
        details: error instanceof Error ? error.message : String(error),
      });
    }
  });

  /**
   * POST /api/chat/reset
   * Reset conversation for a user
   */
  router.post('/reset', async (req, res) => {
    try {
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
    } catch (error) {
      console.error('Error resetting conversation:', error);
      return res.status(500).json({
        error: 'Failed to reset conversation',
        details: error instanceof Error ? error.message : String(error),
      });
    }
  });

  /**
   * GET /api/chat/lead/:userId
   * Get lead data for a user
   */
  router.get('/lead/:userId', async (req, res) => {
    try {
      const { userId } = req.params;

      const data = await agentService.getLeadData(userId);

      return res.json({
        success: true,
        ...data,
      });
    } catch (error) {
      console.error('Error getting lead data:', error);
      return res.status(500).json({
        error: 'Failed to get lead data',
        details: error instanceof Error ? error.message : String(error),
      });
    }
  });

  return router;
};
