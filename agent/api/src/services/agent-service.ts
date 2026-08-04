import { generateAgentResponse } from '@sales-agent/core';
import {
  createSupabaseClientFromEnv,
  createConversationRepository,
  createMessageRepository,
  createDealRepository,
  createLeadRepository,
} from '@sales-agent/supabase';
import { isSuccess, unwrap } from '@sales-agent/shared';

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

    // Save user message first — its id lets load_history exclude it from the query
    const userMessageRow = unwrap(
      await messageRepo.create({
        conversation_id: conversationId,
        role: 'user',
        content: userMessage,
      })
    );

    // Invoke agent graph
    const { responses, stage, greetingData, qualificationData, closingData } =
      await generateAgentResponse({
        userMessage,
        conversationId,
        messageId: userMessageRow.id,
        userId,
        leadId: leadId as string,
        stage: conversation.stage,
        greetingData: (conversation.greeting_data ?? {}) as Record<string, unknown>,
        qualificationData: (conversation.qualification_data ?? {}) as Record<string, unknown>,
        closingData: (conversation.closing_data ?? {}) as Record<string, unknown>,
      });

    const assistantResponse = responses.join(' ');

    // Save assistant messages
    await Promise.all(
      responses.map((content) =>
        messageRepo.create({
          conversation_id: conversationId,
          role: 'assistant',
          content,
        })
      )
    );

    // Update conversation state
    await conversationRepo.update(conversationId, {
      stage: stage as never,
      greeting_data: greetingData as never,
      qualification_data: qualificationData as never,
      closing_data: closingData as never,
    });

    // Update deal based on stage and data
    if (dealId) {
      const collectedSlots = (qualificationData['collected_slots'] ?? {}) as Record<
        string,
        string
      >;

      // Build order data from agent outputs
      const orderData: Record<string, unknown> = {};
      if (greetingData['productInterest']) {
        orderData['product'] = greetingData['productInterest'];
      }
      if (collectedSlots['name']) {
        orderData['customerName'] = collectedSlots['name'];
      }
      if (collectedSlots['phone']) {
        orderData['customerPhone'] = collectedSlots['phone'];
      }

      // Determine deal status
      const dealStatus = closingData['dealClosed'] ? 'won' : DEAL_STATUS_BY_STAGE[stage]!;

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
