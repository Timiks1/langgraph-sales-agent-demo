import { prompt, variables, serializer } from './prompt.js';
import schema from './schema.json' with { type: 'json' };
import { callAgent } from '../../utils/call-agent.js';

export const agentName = 'qualification';
export const agentTemperature = 0.7;
export const agentModel = 'gpt-5.1';

export { prompt, variables, serializer };
export { default as agentSchema } from './schema.json' with { type: 'json' };

export default callAgent({
  prompt,
  name: agentName,
  temperature: agentTemperature,
  variables,
  model: agentModel,
  schema,
  serializer,
});
