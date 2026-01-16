import { handler } from './handler.js';
import { createLogicNode } from '../../utils/create-logic-node.js';

export const agentName = 'transition';
export const type = 'logic' as const; // Not LLM

export { handler };

export default createLogicNode({
  name: agentName,
  handler,
});
