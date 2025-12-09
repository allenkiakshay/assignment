export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  model?: string;
  verification?: string;
  isVerification?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  model: string;
  systemPrompt: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  agentConfig?: Agent;
  attachedAgents?: Agent[];
}

export interface CreateSessionDTO {
  name: string;
  model: string;
  systemPrompt: string;
}

export interface Agent {
  id: string;
  name: string;
  provider: string; // e.g., 'openai', 'anthropic', 'local'
  description?: string;
  contextWindow?: number;
  baseModelId?: string; // The actual model ID used for the API (e.g., 'gemini-pro')
}
