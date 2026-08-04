import { invokeBot, type AgentConfig } from '@repo/agents';
import type { State } from '../../state.js';
import { prompt } from './prompt.js';
import schema from './schema.json' with { type: 'json' };

export const name = 'qualification';

const config: AgentConfig = {
  model: 'gpt-5.1',
  temperature: 0.7,
};

export const variables = (state: State) => () => {
  const { collected_slots = {} } = state.qualification_data;

  return {
    collectedSlots: `**Already collected slots:**\n${JSON.stringify(collected_slots)}`,
  };
};

export const parse = (result: any) => ({
  structured_output: result.parsed,
  content: typeof result.parsed?.response === 'string' ? result.parsed.response : '',
});

export default invokeBot({
  name,
  prompt,
  config,
  schema,
  variables,
  parse,
});
