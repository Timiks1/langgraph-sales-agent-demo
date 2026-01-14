import { handler } from './handler.js';
import { createLogicNode } from '../../utils/create-logic-node.js';

export const name = 'update-lead';
export const type = 'logic' as const;

export { handler };

export default createLogicNode({
  name,
  handler,
});
