import type { AgentState } from '@sales-agent/shared';
import { QUALIFICATION_SLOTS } from '../../config/slots.js';
import { createLeadRepository, createSupabaseClientFromEnv } from '@sales-agent/supabase';
import { isSuccess, unwrap } from '@sales-agent/shared';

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

  // Get qualification output
  const qualificationOutput = state.metadata?.['qualificationOutput'] as
    | { collectedSlots?: Slot[] }
    | undefined;

  if (!qualificationOutput?.collectedSlots || qualificationOutput.collectedSlots.length === 0) {
    console.log('⚠️ [update-lead] No slots to process');
    return {};
  }

  const slots = qualificationOutput.collectedSlots;
  console.log(`📋 [update-lead] Processing ${slots.length} slots:`, slots);

  // Build collected slots map
  const collectedSlots: Record<string, string> = {};
  for (const slot of slots) {
    collectedSlots[slot.name] = slot.value;
  }

  // Map slots to lead fields
  const leadData: Record<string, string> = {};
  for (const slot of slots) {
    const slotDef = QUALIFICATION_SLOTS.find((s) => s.name === slot.name);
    if (slotDef?.leadField) {
      leadData[slotDef.leadField] = slot.value;
      console.log(`  ✓ ${slot.name} → ${slotDef.leadField}: ${slot.value}`);
    }
  }

  // Update lead in database
  const leadId = state.metadata?.['leadId'] as string | undefined;
  if (leadId && Object.keys(leadData).length > 0) {
    const dbResult = createSupabaseClientFromEnv();
    if (isSuccess(dbResult)) {
      const db = unwrap(dbResult);
      const leadRepo = createLeadRepository(db as any);

      const updateResult = await leadRepo.update(leadId, leadData as any);
      if (isSuccess(updateResult)) {
        console.log(`✅ [update-lead] Updated lead ${leadId} in database`);
      } else {
        console.error(`❌ [update-lead] Failed to update lead:`, updateResult.error.message);
      }
    } else {
      console.error(`❌ [update-lead] Failed to connect to database:`, dbResult.error.message);
    }
  } else {
    console.log(`⚠️ [update-lead] No leadId or leadData to update`);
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
