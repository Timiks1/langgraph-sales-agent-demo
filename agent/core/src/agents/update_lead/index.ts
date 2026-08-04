import { randomUUID } from 'node:crypto';
import { AIMessage } from '@langchain/core/messages';
import { getStructuredOutput } from '@repo/agents';
import { QUALIFICATION_SLOTS } from '../../config/slots.js';
import { updateLead } from '../../shared/db.js';
import type { State } from '../../state.js';
import { name as qualificationName } from '../qualification/index.js';

export const name = 'update_lead';

const updateLeadNode: (state: State) => () => Promise<AIMessage> = (state) => async () => {
  const { collectedSlots = [] } = getStructuredOutput(qualificationName, state.messages) as any;

  const collected_slots = collectedSlots.reduce(
    (acc: Record<string, string>, slot: any) => ({ ...acc, [slot.name]: slot.value }),
    {}
  );
  const lead_data = collectedSlots.reduce((acc: Record<string, string>, slot: any) => {
    const def = QUALIFICATION_SLOTS.find((s) => s.name === slot.name)!;
    return { ...acc, [def.leadField!]: slot.value };
  }, {});

  if (Object.keys(lead_data).length > 0) await updateLead(state.lead_id, lead_data);

  return new AIMessage({
    additional_kwargs: {
      structured_output: { collected_slots, lead_data },
    },
    content: '',
    id: randomUUID(),
    name,
  });
};

export default updateLeadNode;
