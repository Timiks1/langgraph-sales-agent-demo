import type { AgentState } from '@sales-agent/shared';

/**
 * Logic node handler - pure function, no LLM
 */
export type LogicHandler = (state: AgentState) => Promise<Partial<AgentState>>;

export interface CreateLogicNodeParams {
  readonly name: string;
  readonly handler: LogicHandler;
}

/**
 * Creates a logic node (no LLM)
 * Returns async function that processes state - same signature as LLM agents
 */
export const createLogicNode = ({ name, handler }: CreateLogicNodeParams) => {
  return async (state: AgentState): Promise<Partial<AgentState>> => {
    console.log(`\n⚙️ [${name}] Running logic node...`);
    const result = await handler(state);
    return result;
  };
};
