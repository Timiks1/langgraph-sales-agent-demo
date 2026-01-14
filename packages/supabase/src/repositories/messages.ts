import type { TypedSupabaseClient } from '../client.js';
import type { Database } from '../types/database.js';
import { success, failure, type Result } from '@sales-agent/shared';

type Message = Database['public']['Tables']['messages']['Row'];
type MessageInsert = Database['public']['Tables']['messages']['Insert'];

export const createMessageRepository = (client: TypedSupabaseClient) => {
  return {
    async create(data: MessageInsert): Promise<Result<Message>> {
      const { data: message, error } = await client
        .from('messages')
        .insert(data)
        .select()
        .single();

      if (error) return failure(new Error(error.message));
      return success(message);
    },

    async getByConversationId(conversationId: string): Promise<Result<Message[]>> {
      const { data, error } = await client
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (error) return failure(new Error(error.message));
      return success(data);
    },
  };
};
