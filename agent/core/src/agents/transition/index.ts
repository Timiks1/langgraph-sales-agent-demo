import { randomUUID } from 'node:crypto';
import { AIMessage } from '@langchain/core/messages';
import { getStructuredOutput } from '@repo/agents';
import { findLast } from 'lodash-es';
import type { State } from '../../state.js';
import { name as greetingName } from '../greeting/index.js';
import { name as qualificationName } from '../qualification/index.js';
import { name as closingName } from '../closing/index.js';

export const name = 'transition';

const AGENT_NAMES: string[] = [greetingName, qualificationName, closingName];

const NEXT_STAGE: Record<string, string> = {
  greeting: 'qualification',
  qualification: 'closing',
  closing: 'completed',
};

const transition: (state: State) => () => Promise<AIMessage> = (state) => async () => {
  const last_agent = findLast(state.messages, (m: any) => AGENT_NAMES.includes(m.name))!.name!;
  const { isComplete, dealClosed } = getStructuredOutput(last_agent, state.messages) as any;
  const complete = Boolean(isComplete || dealClosed);

  return new AIMessage({
    additional_kwargs: {
      structured_output: {
        last_agent,
        complete,
        next_stage: complete ? NEXT_STAGE[last_agent] : last_agent,
      },
    },
    content: '',
    id: randomUUID(),
    name,
  });
};

export default transition;
