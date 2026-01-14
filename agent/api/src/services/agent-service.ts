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
  const db = unwrap(createSupabaseClientFromEnv());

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
    const existingConversation = unwrap(await conversationRepo.getActiveByUserId(userId));

    // Get or create conversation data
    const conversationData = await (async () => {
      if (!existingConversation) {
        // Create new conversation
        const newConversation = unwrap(
          await conversationRepo.create({
            user_id: userId,
            stage: 'greeting',
            greeting_data: {},
            qualification_data: {},
            closing_data: {},
            metadata: {},
          })
        );
        const conversationId = newConversation.id;

        // Create lead for new conversation
        const leadId = unwrap(
          await leadRepo.create({
            conversation_id: conversationId,
            status: 'open',
            score: 0,
          })
        ).id;

        // Create deal linked to lead
        const dealId = unwrap(
          await dealRepo.create({
            lead_id: leadId,
            status: 'new',
            order_data: {},
          })
        ).id;

        // Store lead and deal IDs in metadata
        await conversationRepo.update(conversationId, {
          metadata: { leadId, dealId },
        });

        return { conversation: newConversation, conversationId, leadId, dealId };
      }

      // Existing conversation
      const metadata = existingConversation.metadata as
        | { leadId?: string; dealId?: string }
        | undefined;
      return {
        conversation: existingConversation,
        conversationId: existingConversation.id,
        leadId: metadata?.leadId ?? null,
        dealId: metadata?.dealId ?? null,
      };
    })();

    const { conversation, conversationId, leadId, dealId } = conversationData;

    // Load conversation messages
    const dbMessages = unwrap(await messageRepo.getByConversationId(conversationId));

    // Save user message
    unwrap(
      await messageRepo.create({
        conversation_id: conversationId,
        role: 'user',
        content: userMessage,
      })
    );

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
    const lastMessage = result.messages[result.messages.length - 1]!;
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
      const dealStatus = closingData?.dealClosed ? 'won' : DEAL_STATUS_BY_STAGE[result.stage]!;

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
      return { messages: [], conversationId: null };
    }

    const conversation = conversationResult.value;
    if (!conversation) {
      return { messages: [], conversationId: null };
    }

    const messagesResult = await messageRepo.getByConversationId(conversation.id);
    if (!isSuccess(messagesResult)) {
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
