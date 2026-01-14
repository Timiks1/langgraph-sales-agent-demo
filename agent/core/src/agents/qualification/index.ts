import { prompt, variables, serializer } from './prompt.js';
import schema from './schema.json' with { type: 'json' };
import { invokeBot } from '../../utils/invoke-bot.js';

export const name = 'qualification';
export const temperature = 0.7;
export const model = 'gpt-5.1';

export { prompt, variables, schema, serializer };

export default invokeBot({
  prompt,
  name,
  temperature,
  variables,
  model,
  schema,
  serializer,
});
