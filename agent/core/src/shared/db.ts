import {
  createLeadRepository,
  createMessageRepository,
  createSupabaseClientFromEnv,
} from '@sales-agent/supabase';
import { unwrap } from '@sales-agent/shared';

const client = () => unwrap(createSupabaseClientFromEnv()) as any;

export const loadMessages = async (conversation_id: string) =>
  unwrap(await createMessageRepository(client()).getByConversationId(conversation_id));

export const updateLead = async (lead_id: string, data: Record<string, string>) =>
  unwrap(await createLeadRepository(client()).update(lead_id, data));
