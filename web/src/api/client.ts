const API_BASE = '/api';

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

export interface LeadData {
  contactName: string;
  phone: string;
  product: string;
}

export const api = {
  async sendMessage(userId: string, message: string): Promise<string> {
    const response = await fetch(`${API_BASE}/chat/message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, message }),
    });

    if (!response.ok) {
      throw new Error('Failed to send message');
    }

    const data = await response.json();
    return data.response;
  },

  async getHistory(userId: string): Promise<Message[]> {
    const response = await fetch(`${API_BASE}/chat/history/${userId}`);

    if (!response.ok) {
      throw new Error('Failed to get history');
    }

    const data = await response.json();
    return data.messages || [];
  },

  async resetConversation(userId: string): Promise<void> {
    const response = await fetch(`${API_BASE}/chat/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId }),
    });

    if (!response.ok) {
      throw new Error('Failed to reset conversation');
    }
  },

  async getLeadData(userId: string): Promise<LeadData | null> {
    const response = await fetch(`${API_BASE}/chat/lead/${userId}`);

    if (!response.ok) {
      throw new Error('Failed to get lead data');
    }

    const data = await response.json();
    return data.leadData || null;
  },
};
