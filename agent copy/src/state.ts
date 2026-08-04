import { Annotation } from '@langchain/langgraph'
import type { AIMessage, HumanMessage } from '@langchain/core/messages'

export const StateAnnotation = Annotation.Root({
  // --- Identity ---
  account_id: Annotation<string>({ reducer: (x, y) => y ?? x, default: () => '' }),
  chat_id: Annotation<string>({ reducer: (x, y) => y ?? x, default: () => '' }),
  message_id: Annotation<string>({ reducer: (x, y) => y ?? x, default: () => '' }),

  // --- Input ---
  user_message: Annotation<string>({ reducer: (x, y) => y ?? x, default: () => '' }),

  // --- Messages ---
  messages: Annotation<Array<AIMessage | HumanMessage>>({
    reducer: (x, y) => {
      const combined = [...x, ...y]
      return combined.filter((m, i, arr) => arr.findIndex((n) => n.id === m.id) === i)
    },
    default: () => [],
  }),
})

export type State = typeof StateAnnotation.State
