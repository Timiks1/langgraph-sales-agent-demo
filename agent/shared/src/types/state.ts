import { z } from 'zod';
import { Annotation } from '@langchain/langgraph';
import type { BaseMessage } from '@langchain/core/messages';

/**
 * Sales conversation stages
 */
export const SalesStageSchema = z.enum(['greeting', 'qualification', 'closing', 'completed']);

export type SalesStage = z.infer<typeof SalesStageSchema>;

/**
 * Agent state for LangGraph
 */
export interface AgentState {
  conversationId: string;
  userId: string;
  stage: SalesStage;
  messages: BaseMessage[];
  greetingData?: Record<string, unknown>;
  qualificationData?: Record<string, unknown>;
  closingData?: Record<string, unknown>;
  nextAction?: string;
  metadata?: Record<string, unknown>;
}

/**
 * State annotation for LangGraph
 */
export const StateAnnotation = Annotation.Root({
  conversationId: Annotation<string>,
  userId: Annotation<string>,
  stage: Annotation<'greeting' | 'qualification' | 'closing' | 'completed'>,
  messages: Annotation<BaseMessage[]>({
    reducer: (current: BaseMessage[], update: BaseMessage[]) => update ?? current,
    default: () => [],
  }),
  greetingData: Annotation<Record<string, unknown>>({
    reducer: (current: any, update: any) => ({ ...current, ...update }),
    default: () => ({}),
  }),
  qualificationData: Annotation<Record<string, unknown>>({
    reducer: (current: any, update: any) => ({ ...current, ...update }),
    default: () => ({}),
  }),
  closingData: Annotation<Record<string, unknown>>({
    reducer: (current: any, update: any) => ({ ...current, ...update }),
    default: () => ({}),
  }),
  nextAction: Annotation<string | undefined>,
  metadata: Annotation<Record<string, unknown>>({
    reducer: (current: any, update: any) => ({ ...current, ...update }),
    default: () => ({}),
  }),
});

export type State = typeof StateAnnotation.State;
