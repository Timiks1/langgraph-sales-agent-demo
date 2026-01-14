import type { AgentState } from '@sales-agent/shared';
import { QUALIFICATION_SLOTS } from '../../config/slots.js';
import { createLeadRepository, createSupabaseClientFromEnv } from '@sales-agent/supabase';
import { unwrap } from '@sales-agent/shared';
import { getStructuredOutput } from '@sales-agent/utils';

/**
 * Update Lead handler - maps slots to lead fields and updates DB
 * This is called after qualification agent collects slots
 */

interface Slot {
  name: string;
  value: string;
}

export const handler = async (state: AgentState): Promise<Partial<AgentState>> => {
  console.log('💾 [update-lead] Processing slots...');

  // Get qualification output from messages using getStructuredOutput
  const qualificationOutput = getStructuredOutput(state.messages, 'qualification')! as {
    collectedSlots: Slot[];
  };

  const slots = qualificationOutput.collectedSlots;

  if (slots.length === 0) {
    console.log('⚠️ [update-lead] No slots to process');
    return {};
  }
  console.log(`📋 [update-lead] Processing ${slots.length} slots:`, slots);

  // Build collected slots map
  const collectedSlots = slots.reduce<Record<string, string>>((acc, slot) => {
    acc[slot.name] = slot.value;
    return acc;
  }, {});

  // Map slots to lead fields
  const leadData = slots.reduce<Record<string, string>>((acc, slot) => {
    const slotDef = QUALIFICATION_SLOTS.find((s) => s.name === slot.name)!;
    acc[slotDef.leadField!] = slot.value;
    console.log(`  ✓ ${slot.name} → ${slotDef.leadField}: ${slot.value}`);
    return acc;
  }, {});

  // Update lead in database
  const leadId = state.metadata['leadId'] as string;

  if (Object.keys(leadData).length > 0) {
    const db = unwrap(createSupabaseClientFromEnv());
    const leadRepo = createLeadRepository(db);

    unwrap(await leadRepo.update(leadId, leadData));
    console.log(`✅ [update-lead] Updated lead ${leadId} in database`);
  }

  // Update qualificationData with collected slots
  return {
    qualificationData: {
      ...state.qualificationData,
      collectedSlots,
      leadData,
    },
  };
};
