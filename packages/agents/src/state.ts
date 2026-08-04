import type { AIMessage, HumanMessage } from '@langchain/core/messages'

export type BaseState = {
  messages: Array<AIMessage | HumanMessage>
  conversation_id?: string | null
  account_id?: string
  message_id?: string
}
