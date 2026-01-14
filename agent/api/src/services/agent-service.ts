import buildSalesGraph from '@sales-agent/core';
import {
  createSupabaseClientFromEnv,
  createConversationRepository,
  createMessageRepository,
  createDealRepository,
  createLeadRepository,
} from '@sales-agent/supabase';
import type { AgentState } from '@sales-agent/shared';
import { isSuccess, unwrap } from '@sales-agent/shared';
import { HumanMessage, AIMessage } from '@langchain/core/messages';

/**
 * Deal status by stage
 */
const DEAL_STATUS_BY_STAGE: Record<string, string> = {
  greeting: 'new',
  qualification: 'qualifying',
  closing: 'negotiating',
  completed: 'won',
};

/**
 * Agent Service
 * Manages sales agent interactions and state persistence
 */
export const createAgentService = () => {
  // Initialize database client
  const dbResult = createSupabaseClientFromEnv();
  if (!isSuccess(dbResult)) {
    throw new Error(`Failed to initialize database: ${dbResult.error.message}`);
  }
  const db = unwrap(dbResult);

  // Initialize repositories
  const conversationRepo = createConversationRepository(db as any);
  const messageRepo = createMessageRepository(db as any);
  const dealRepo = createDealRepository(db as any);
  const leadRepo = createLeadRepository(db as any);

  // Initialize LangGraph
  const { compiled: graph } = buildSalesGraph();

  /**
   * Process user message
   */
  const processMessage = async (userId: string, userMessage: string): Promise<string> => {
    // Get or create conversation
    const conversationResult = await conversationRepo.getActiveByUserId(userId);
    if (!isSuccess(conversationResult)) {
      throw new Error(`Database error: ${conversationResult.error.message}`);
    }

    let conversation = conversationResult.value;
    let conversationId: string;
    let dealId: string | null = null;
    let leadId: string | null = null;

    if (!conversation) {
      // Create new conversation
      const createResult = await conversationRepo.create({
        user_id: userId,
        stage: 'greeting',
        greeting_data: {},
        qualification_data: {},
        closing_data: {},
        metadata: {},
      });

      if (!isSuccess(createResult)) {
        throw new Error(`Failed to create conversation: ${createResult.error.message}`);
      }

      conversation = createResult.value;
      conversationId = conversation.id;

      // Create lead for new conversation
      const leadResult = await leadRepo.create({
        conversation_id: conversationId,
        status: 'open',
        score: 0,
      });

      if (isSuccess(leadResult)) {
        leadId = leadResult.value.id;

        // Create deal linked to lead
        const dealResult = await dealRepo.create({
          lead_id: leadId,
          status: 'new',
          order_data: {},
        });

        if (isSuccess(dealResult)) {
          dealId = dealResult.value.id;
        }

        // Store lead and deal IDs in metadata
        await conversationRepo.update(conversationId, {
          metadata: { leadId, dealId },
        });
      }
    } else {
      conversationId = conversation.id;
      const metadata = conversation.metadata as { leadId?: string; dealId?: string };
      leadId = metadata?.leadId ?? null;
      dealId = metadata?.dealId ?? null;
    }

    // Load conversation messages
    const messagesResult = await messageRepo.getByConversationId(conversationId);
    if (!isSuccess(messagesResult)) {
      throw new Error(`Failed to load messages: ${messagesResult.error.message}`);
    }

    const dbMessages = messagesResult.value;

    // Save user message
    const userMessageResult = await messageRepo.create({
      conversation_id: conversationId,
      role: 'user',
      content: userMessage,
    });

    if (!isSuccess(userMessageResult)) {
      throw new Error(`Failed to save user message: ${userMessageResult.error.message}`);
    }

    // Build agent state - convert DB messages to LangChain messages
    const messages = [
      ...dbMessages.map((m) => {
        if (m.role === 'assistant') {
          return new AIMessage({ content: m.content });
        }
        return new HumanMessage({ content: m.content });
      }),
      new HumanMessage({ content: userMessage }),
    ];

    const state: AgentState = {
      conversationId,
      userId,
      stage: conversation.stage as AgentState['stage'],
      messages,
      greetingData: conversation.greeting_data as Record<string, unknown>,
      qualificationData: conversation.qualification_data as Record<string, unknown>,
      closingData: conversation.closing_data as Record<string, unknown>,
      metadata: {
        ...(conversation.metadata as Record<string, unknown>),
        leadId,
        dealId,
      },
    };

    // Invoke agent graph
    const result = await graph.invoke(state);

    // Extract assistant response
    const lastMessage = result.messages[result.messages.length - 1];
    if (!lastMessage || lastMessage._getType() !== 'ai') {
      throw new Error('No assistant response generated');
    }

    const assistantResponse =
      typeof lastMessage.content === 'string'
        ? lastMessage.content
        : JSON.stringify(lastMessage.content);

    // Save assistant message
    await messageRepo.create({
      conversation_id: conversationId,
      role: 'assistant',
      content: assistantResponse,
    });

    // Update conversation state
    await conversationRepo.update(conversationId, {
      stage: result.stage,
      greeting_data: result.greetingData as never,
      qualification_data: result.qualificationData as never,
      closing_data: result.closingData as never,
      metadata: result.metadata as never,
    });

    // Update deal based on stage and data
    if (dealId) {
      const greetingData = result.greetingData as { productInterest?: string } | undefined;
      const qualificationData = result.qualificationData as
        | {
            customerName?: string;
            customerPhone?: string;
          }
        | undefined;
      const closingData = result.closingData as { dealClosed?: boolean } | undefined;

      // Build order data from greeting
      const orderData: Record<string, unknown> = {};
      if (greetingData?.productInterest) {
        orderData['product'] = greetingData.productInterest;
      }
      if (qualificationData?.customerName) {
        orderData['customerName'] = qualificationData.customerName;
      }
      if (qualificationData?.customerPhone) {
        orderData['customerPhone'] = qualificationData.customerPhone;
      }

      // Determine deal status
      let dealStatus = DEAL_STATUS_BY_STAGE[result.stage] ?? 'new';
      if (closingData?.dealClosed) {
        dealStatus = 'won';
      }

      await dealRepo.update(dealId, {
        status: dealStatus,
        order_data: orderData as never,
      });
    }

    return assistantResponse;
  };

  /**
   * Reset conversation for user
   */
  const resetConversation = async (userId: string): Promise<void> => {
    const conversationResult = await conversationRepo.getActiveByUserId(userId);
    if (!isSuccess(conversationResult)) {
      return;
    }

    const conversation = conversationResult.value;
    if (conversation) {
      const dealId = (conversation.metadata as { dealId?: string })?.dealId;

      await conversationRepo.update(conversation.id, {
        stage: 'completed',
      });

      // Mark deal as lost if conversation is reset
      if (dealId) {
        await dealRepo.update(dealId, {
          status: 'lost',
        });
      }
    }
  };

  /**
   * Get conversation history
   */
  const getConversationHistory = async (userId: string) => {
    const conversationResult = await conversationRepo.getActiveByUserId(userId);
    if (!isSuccess(conversationResult)) {
      console.error('Error getting active conversation:', conversationResult.error);
      return { messages: [], conversationId: null };
    }

    const conversation = conversationResult.value;
    if (!conversation) {
      return { messages: [], conversationId: null };
    }

    const messagesResult = await messageRepo.getByConversationId(conversation.id);
    if (!isSuccess(messagesResult)) {
      console.error('Error getting messages:', messagesResult.error);
      return { messages: [], conversationId: conversation.id };
    }

    return {
      conversationId: conversation.id,
      messages: messagesResult.value.map((m) => ({
        role: m.role,
        content: m.content,
        timestamp: m.created_at,
      })),
    };
  };

  /**
   * Get lead data for user
   */
  const getLeadData = async (userId: string) => {
    const conversationResult = await conversationRepo.getActiveByUserId(userId);
    if (!isSuccess(conversationResult)) {
      return { leadData: null };
    }

    const conversation = conversationResult.value;
    if (!conversation) {
      return { leadData: null };
    }

    const metadata = conversation.metadata as { leadId?: string };
    const leadId = metadata?.leadId;

    if (!leadId) {
      return { leadData: null };
    }

    const leadResult = await leadRepo.getById(leadId);
    if (!isSuccess(leadResult)) {
      return { leadData: null };
    }

    const lead = leadResult.value;
    if (!lead) {
      return { leadData: null };
    }

    // Extract product from greeting data
    const greetingData = conversation.greeting_data as { productInterest?: string } | null;
    const product = greetingData?.productInterest || null;

    return {
      leadData: {
        contactName: lead.contact_name || '',
        phone: lead.phone || '',
        product: product || '',
      },
    };
  };

  return {
    processMessage,
    resetConversation,
    getConversationHistory,
    getLeadData,
  };
};

export type AgentService = ReturnType<typeof createAgentService>;
