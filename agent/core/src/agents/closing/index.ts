import { invokeBot, type AgentConfig } from '@repo/agents';
import type { State } from '../../state.js';
import { prompt } from './prompt.js';
import schema from './schema.json' with { type: 'json' };

export const name = 'closing';

const config: AgentConfig = {
  model: 'gpt-5.1',
  temperature: 0.7,
};

export const variables = (state: State) => () => {
  const { productInterest } = state.greeting_data;
  const { collected_slots = {} } = state.qualification_data;

  return {
    orderData: [
      '**Order data:**',
      `- Product: ${productInterest ?? 'unknown'}`,
      `- Name: ${collected_slots.name ?? 'unknown'}`,
      `- Phone: ${collected_slots.phone ?? 'unknown'}`,
    ].join('\n'),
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
