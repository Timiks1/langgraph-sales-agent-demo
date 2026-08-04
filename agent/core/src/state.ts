import { Annotation } from '@langchain/langgraph';
import type { AIMessage, HumanMessage } from '@langchain/core/messages';

export const StateAnnotation = Annotation.Root({
  // --- Identity ---
  conversation_id: Annotation<string>({ reducer: (x, y) => y ?? x, default: () => '' }),
  user_id: Annotation<string>({ reducer: (x, y) => y ?? x, default: () => '' }),
  lead_id: Annotation<string>({ reducer: (x, y) => y ?? x, default: () => '' }),
  message_id: Annotation<string>({ reducer: (x, y) => y ?? x, default: () => '' }),

  // --- Input ---
  user_message: Annotation<string>({ reducer: (x, y) => y ?? x, default: () => '' }),
  stage: Annotation<string>({ reducer: (x, y) => y ?? x, default: () => 'greeting' }),

  // --- Conversation data (loaded from and persisted to the DB by the API layer) ---
  greeting_data: Annotation<Record<string, any>>({ reducer: (x, y) => ({ ...x, ...y }), default: () => ({}) }),
  qualification_data: Annotation<Record<string, any>>({ reducer: (x, y) => ({ ...x, ...y }), default: () => ({}) }),
  closing_data: Annotation<Record<string, any>>({ reducer: (x, y) => ({ ...x, ...y }), default: () => ({}) }),

  // --- Messages ---
  messages: Annotation<Array<AIMessage | HumanMessage>>({
    reducer: (x, y) => {
      const combined = [...x, ...y];
      return combined.filter((m, i, arr) => arr.findIndex((n) => n.id === m.id) === i);
    },
    default: () => [],
  }),
});

export type State = typeof StateAnnotation.State;
