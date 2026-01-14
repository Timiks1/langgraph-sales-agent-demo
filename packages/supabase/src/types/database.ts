/**
 * Supabase Database Types
 * Generated types for the Sales Agent demo database schema
 */

export interface Database {
  public: {
    Tables: {
      conversations: {
        Row: {
          id: string;
          user_id: string;
          stage: string;
          greeting_data: unknown | null;
          qualification_data: unknown | null;
          closing_data: unknown | null;
          metadata: unknown | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          stage?: string;
          greeting_data?: unknown | null;
          qualification_data?: unknown | null;
          closing_data?: unknown | null;
          metadata?: unknown | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          stage?: string;
          greeting_data?: unknown | null;
          qualification_data?: unknown | null;
          closing_data?: unknown | null;
          metadata?: unknown | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      messages: {
        Row: {
          id: string;
          conversation_id: string;
          role: string;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          role: string;
          content: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          conversation_id?: string;
          role?: string;
          content?: string;
          created_at?: string;
        };
      };
      leads: {
        Row: {
          id: string;
          conversation_id: string;
          contact_name: string | null;
          phone: string | null;
          product_interest: string | null;
          status: string;
          score: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          contact_name?: string | null;
          phone?: string | null;
          product_interest?: string | null;
          status?: string;
          score?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          conversation_id?: string;
          contact_name?: string | null;
          phone?: string | null;
          product_interest?: string | null;
          status?: string;
          score?: number | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      deals: {
        Row: {
          id: string;
          lead_id: string;
          status: string;
          order_data: unknown | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          lead_id: string;
          status?: string;
          order_data?: unknown | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          lead_id?: string;
          status?: string;
          order_data?: unknown | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Views: {};
    Functions: {};
    Enums: {};
  };
}
