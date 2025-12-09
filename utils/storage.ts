import { ChatSession, CreateSessionDTO, Message, Agent } from '@/types';
import { AGENTS } from './constants';

const STORAGE_KEY = 'chat_sessions';
const AGENTS_KEY = 'ai_agents';

const DEFAULT_AGENTS: Agent[] = AGENTS;

export const storage = {
  getAgents: (): Agent[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(AGENTS_KEY);
    
    let customAgents: Agent[] = [];
    if (data) {
        try {
            const parsed = JSON.parse(data);
            const baseIds = new Set(AGENTS.map(m => m.id));
            customAgents = parsed.filter((m: Agent) => {
                if (baseIds.has(m.id)) return false;
                if (m.id.startsWith('gemini-') && !baseIds.has(m.id)) return false;
                return true;
            });
        } catch (e) {
            console.error("Failed to parse agents", e);
        }
    }
    
    return customAgents;
  },

  addAgent: (agent: Agent) => {
    const currentAgents = storage.getAgents();
    if (currentAgents.some(m => m.id === agent.id)) return;
    
    const baseIds = new Set(AGENTS.map(m => m.id));
    const customAgents = currentAgents.filter(m => !baseIds.has(m.id));
    
    const newCustomAgents = [...customAgents, agent];
    localStorage.setItem(AGENTS_KEY, JSON.stringify(newCustomAgents));
  },

  deleteAgent: (id: string) => {
    if (AGENTS.some(m => m.id === id)) return;

    const currentAgents = storage.getAgents();
    const baseIds = new Set(AGENTS.map(m => m.id));
    
    const newCustomAgents = currentAgents.filter(m => !baseIds.has(m.id) && m.id !== id);
    
    localStorage.setItem(AGENTS_KEY, JSON.stringify(newCustomAgents));
  },

  resetAgents: () => {
    localStorage.removeItem(AGENTS_KEY);
    return AGENTS;
  },

  getSessions: (): ChatSession[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  getSession: (id: string): ChatSession | undefined => {
    const sessions = storage.getSessions();
    return sessions.find(s => s.id === id);
  },

  createSession: (data: CreateSessionDTO): ChatSession => {
    const sessions = storage.getSessions();
    const newSession: ChatSession = {
      id: crypto.randomUUID(),
      title: data.name || 'New Chat',
      model: data.model,
      systemPrompt: data.systemPrompt,
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify([newSession, ...sessions]));
    return newSession;
  },

  updateSession: (id: string, updates: Partial<ChatSession>) => {
    const sessions = storage.getSessions();
    const index = sessions.findIndex(s => s.id === id);
    if (index === -1) return;

    sessions[index] = { ...sessions[index], ...updates, updatedAt: Date.now() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  },

  addMessage: (sessionId: string, message: Message) => {
    const sessions = storage.getSessions();
    const index = sessions.findIndex(s => s.id === sessionId);
    if (index === -1) return;

    sessions[index].messages.push(message);
    sessions[index].updatedAt = Date.now();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  },
  
  deleteSession: (id: string) => {
    const sessions = storage.getSessions();
    const newSessions = sessions.filter(s => s.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSessions));
  }
};
