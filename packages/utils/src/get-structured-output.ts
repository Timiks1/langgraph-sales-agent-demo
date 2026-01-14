import type { BaseMessage } from '@langchain/core/messages';

/**
 * Extract structured output from messages by agent name
 */
export const getStructuredOutput = (messages: BaseMessage[], agentName: string): unknown => {
  const agentMessages = messages.filter((msg) => msg._getType() === 'ai' && msg.name === agentName);

  if (agentMessages.length === 0) {
    return null;
  }

  const lastMessage = agentMessages[agentMessages.length - 1];

  if (!lastMessage) {
    return null;
  }

  const structuredOutput = lastMessage.additional_kwargs?.['structured_output'];

  return structuredOutput ?? null;
};
