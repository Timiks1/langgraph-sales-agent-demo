import { randomUUID } from 'node:crypto';
import { AIMessage, HumanMessage } from '@langchain/core/messages';
import { loadMessages } from '../db.js';
import type { State } from '../../state.js';

export async function loadHistoryNode(state: State): Promise<Partial<State>> {
  const rows = await loadMessages(state.conversation_id);

  const history = rows
    .filter((row) => row.id !== state.message_id)
    .map((row) =>
      row.role === 'user'
        ? new HumanMessage({ id: row.id, content: row.content, name: 'user' })
        : new AIMessage({ id: row.id, content: row.content, name: 'agent' })
    );

  return {
    messages: [
      ...history,
      new HumanMessage({ id: randomUUID(), content: state.user_message, name: 'user' }),
    ],
  };
}
