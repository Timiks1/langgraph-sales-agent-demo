import type { TypedSupabaseClient } from '../client.js';
import type { Database } from '../types/database.js';
import { success, failure, type Result } from '@sales-agent/shared';

type Conversation = Database['public']['Tables']['conversations']['Row'];
type ConversationInsert = Database['public']['Tables']['conversations']['Insert'];
type ConversationUpdate = Database['public']['Tables']['conversations']['Update'];

export const createConversationRepository = (client: TypedSupabaseClient) => {
  return {
    async create(data: ConversationInsert): Promise<Result<Conversation>> {
      const { data: conversation, error } = await client
        .from('conversations')
        .insert(data)
        .select()
        .single();

      if (error) return failure(new Error(error.message));
      return success(conversation);
    },

    async getById(id: string): Promise<Result<Conversation | null>> {
      const { data, error } = await client.from('conversations').select('*').eq('id', id).single();

      if (error) {
        if (error.code === 'PGRST116') return success(null);
        return failure(new Error(error.message));
      }
      return success(data);
    },

    async getActiveByUserId(userId: string): Promise<Result<Conversation | null>> {
      const { data, error } = await client
        .from('conversations')
        .select('*')
        .eq('user_id', userId)
        .neq('stage', 'completed')
        .order('updated_at', { ascending: false })
        .limit(1);

      if (error) return failure(new Error(error.message));
      return success(data && data.length > 0 ? data[0] : null);
    },

    async update(id: string, data: ConversationUpdate): Promise<Result<Conversation>> {
      const { data: conversation, error } = await client
        .from('conversations')
        .update(data)
        .eq('id', id)
        .select()
        .single();

      if (error) return failure(new Error(error.message));
      return success(conversation);
    },

    async deactivate(id: string): Promise<Result<void>> {
      // Note: is_active column does not exist in current schema
      // This method is kept for interface compatibility but does nothing
      console.log(`[conversations] deactivate called for ${id} (no-op)`);
      return success(undefined);
    },
  };
};
