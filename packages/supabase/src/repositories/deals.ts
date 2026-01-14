import type { TypedSupabaseClient } from '../client.js';
import type { Database } from '../types/database.js';
import { success, failure, type Result } from '@sales-agent/shared';

type Deal = Database['public']['Tables']['deals']['Row'];
type DealInsert = Database['public']['Tables']['deals']['Insert'];
type DealUpdate = Database['public']['Tables']['deals']['Update'];

export const createDealRepository = (client: TypedSupabaseClient) => {
  return {
    async create(data: DealInsert): Promise<Result<Deal>> {
      const { data: deal, error } = await client
        .from('deals')
        .insert(data)
        .select()
        .single();

      if (error) return failure(new Error(error.message));
      return success(deal);
    },

    async getById(id: string): Promise<Result<Deal | null>> {
      const { data, error } = await client
        .from('deals')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return success(null);
        return failure(new Error(error.message));
      }
      return success(data);
    },

    async update(id: string, data: DealUpdate): Promise<Result<Deal>> {
      const { data: deal, error } = await client
        .from('deals')
        .update(data)
        .eq('id', id)
        .select()
        .single();

      if (error) return failure(new Error(error.message));
      return success(deal);
    },
  };
};
