import type { TypedSupabaseClient } from '../client.js';
import type { Database } from '../types/database.js';
import { success, failure, type Result } from '@sales-agent/shared';

type Lead = Database['public']['Tables']['leads']['Row'];
type LeadInsert = Database['public']['Tables']['leads']['Insert'];
type LeadUpdate = Database['public']['Tables']['leads']['Update'];

export const createLeadRepository = (client: TypedSupabaseClient) => {
  return {
    async create(data: LeadInsert): Promise<Result<Lead>> {
      const { data: lead, error } = await client
        .from('leads')
        .insert(data)
        .select()
        .single();

      if (error) return failure(new Error(error.message));
      return success(lead);
    },

    async getById(id: string): Promise<Result<Lead | null>> {
      const { data, error} = await client
        .from('leads')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return success(null);
        return failure(new Error(error.message));
      }
      return success(data);
    },

    async getByConversationId(conversationId: string): Promise<Result<Lead | null>> {
      const { data, error } = await client
        .from('leads')
        .select('*')
        .eq('conversation_id', conversationId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return success(null);
        return failure(new Error(error.message));
      }
      return success(data);
    },

    async update(id: string, data: LeadUpdate): Promise<Result<Lead>> {
      const { data: lead, error } = await client
        .from('leads')
        .update(data)
        .eq('id', id)
        .select()
        .single();

      if (error) return failure(new Error(error.message));
      return success(lead);
    },

    async getAll(): Promise<Result<Lead[]>> {
      const { data, error } = await client
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) return failure(new Error(error.message));
      return success(data);
    },
  };
};
