import { randomUUID } from 'node:crypto'
import { AIMessage, HumanMessage } from '@langchain/core/messages'
import { getChatHistory } from '@repo/db'
import type { State } from '../../state'

export async function loadHistoryNode(state: State): Promise<Partial<State>> {
  const rows = getChatHistory({ chat_id: state.chat_id, excludeId: state.message_id })

  const history = rows.map((row) =>
    row.role === 'user'
      ? new HumanMessage({ id: row.id, content: row.text, name: 'user' })
      : new AIMessage({ id: row.id, content: row.text, name: 'agent' }),
  )

  return {
    messages: [...history, new HumanMessage({ id: randomUUID(), content: state.user_message, name: 'user' })],
  }
}
