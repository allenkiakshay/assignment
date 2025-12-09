'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { storage } from '@/utils/storage';
import { Message, Agent } from '@/types';
import { PROVIDER_ICONS, AGENTS } from '@/utils/constants';

export default function ChatPage() {
  const router = useRouter();
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(true);
  const [inputValue, setInputValue] = useState('');
  const [selectedAgent, setSelectedAgent] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [agents, setAgents] = useState<Agent[]>([]);
  const [isAgentDropdownOpen, setIsAgentDropdownOpen] = useState(false);

  useEffect(() => {
    // Combine custom agents with base agents for the selection list
    const customAgents = storage.getAgents();
    const allAgents = [...customAgents, ...AGENTS];
    setAgents(allAgents);
    if (allAgents.length > 0) {
      setSelectedAgent(allAgents[0].id);
    }
  }, []);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    // Create new session
    const session = storage.createSession({
      name: inputValue.slice(0, 30) + (inputValue.length > 30 ? '...' : ''),
      model: selectedAgent,
      systemPrompt: systemPrompt || 'You are a helpful AI assistant.'
    });

    // Add the first message
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: inputValue,
      timestamp: Date.now()
    };
    storage.addMessage(session.id, userMessage);

    // Redirect to the new session
    router.push(`/chat/${session.id}`);
  };

  const currentAgentName = agents.find(m => m.id === selectedAgent)?.name || 'Select Agent';
  const currentAgentProvider = agents.find(m => m.id === selectedAgent)?.provider || 'Google';

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <Sidebar isOpen={isLeftSidebarOpen} toggle={() => setIsLeftSidebarOpen(!isLeftSidebarOpen)} />
      
      <div className="flex-1 flex flex-col min-w-0 relative transition-all duration-300">
        {/* Header with Agent Selector */}
        <div className="absolute top-4 left-4 right-4 z-20 flex justify-between items-start pointer-events-none">
            <div className="pointer-events-auto flex items-center gap-2">
                {!isLeftSidebarOpen && (
                    <button 
                        onClick={() => setIsLeftSidebarOpen(true)} 
                        className="p-2 bg-white/80 backdrop-blur-sm text-slate-600 hover:text-slate-900 rounded-lg shadow-sm border border-slate-200 transition-all hover:shadow-md mr-2"
                        title="Open Sidebar"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                            <path fillRule="evenodd" d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zm0 10.5a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75a.75.75 0 01-.75-.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10z" clipRule="evenodd" />
                        </svg>
                    </button>
                )}
                
                <div className="relative">
                    <button 
                        onClick={() => setIsAgentDropdownOpen(!isAgentDropdownOpen)}
                        className="flex items-center gap-2 px-3 py-2 bg-white/80 backdrop-blur-sm rounded-xl hover:bg-white text-slate-700 font-semibold text-lg transition-all shadow-sm border border-transparent hover:border-slate-200"
                    >
                        {currentAgentName}
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={`w-5 h-5 transition-transform ${isAgentDropdownOpen ? 'rotate-180' : ''}`}>
                            <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                        </svg>
                    </button>

                    {isAgentDropdownOpen && (
                        <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden py-1 animate-in fade-in zoom-in-95 duration-100">
                            {agents.map((agent) => (
                                <button
                                    key={agent.id}
                                    onClick={() => {
                                        setSelectedAgent(agent.id);
                                        setIsAgentDropdownOpen(false);
                                    }}
                                    className={`w-full px-4 py-3 text-left flex items-center gap-3 hover:bg-slate-50 transition-colors ${
                                        selectedAgent === agent.id ? 'bg-indigo-50 text-indigo-600' : 'text-slate-700'
                                    }`}
                                >
                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                        selectedAgent === agent.id ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'
                                    }`}>
                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={agent.provider === 'Google' ? 'currentColor' : 'none'} stroke={agent.provider === 'Google' ? 'none' : 'currentColor'} strokeWidth={agent.provider === 'Google' ? 0 : 1.5} className="w-5 h-5">
                                            <path strokeLinecap="round" strokeLinejoin="round" d={PROVIDER_ICONS[agent.provider]} />
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="font-medium text-sm">{agent.name}</div>
                                        <div className="text-xs opacity-60">{agent.provider}</div>
                                    </div>
                                    {selectedAgent === agent.id && (
                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 ml-auto text-indigo-600">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    )}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center bg-white p-4">
            <div className="w-full max-w-2xl flex flex-col items-center gap-8">
                <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-indigo-200 mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" fill={currentAgentProvider === 'Google' ? 'currentColor' : 'none'} viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                        <path strokeLinecap="round" strokeLinejoin="round" d={PROVIDER_ICONS[currentAgentProvider]} />
                    </svg>
                </div>
                
                <div className="w-full">
                    <textarea
                        value={systemPrompt}
                        onChange={(e) => setSystemPrompt(e.target.value)}
                        placeholder="Enter a system prompt (optional)... e.g. 'You are a coding expert'"
                        className="w-full p-3 mb-4 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none text-sm"
                        rows={2}
                    />
                </div>
                <h2 className="text-3xl font-bold text-slate-800">How can I help you today?</h2>
                
                <div className="w-full max-w-2xl">
                    <form onSubmit={handleSendMessage} className="relative">
                        <input
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            placeholder="Message ChatGPT..."
                            className="w-full p-4 pr-12 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-slate-800 placeholder-slate-400 text-lg"
                            autoFocus
                        />
                        <button 
                            type="submit"
                            disabled={!inputValue.trim()}
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-indigo-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-700 transition-colors"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                                <path d="M3.105 2.289a.75.75 0 00-.826.95l1.414 4.925A1.5 1.5 0 005.135 9.25h6.115a.75.75 0 010 1.5H5.135a1.5 1.5 0 00-1.442 1.086l-1.414 4.926a.75.75 0 00.826.95 28.896 28.896 0 0015.293-7.154.75.75 0 000-1.115A28.897 28.897 0 003.105 2.289z" />
                            </svg>
                        </button>
                    </form>
                </div>
            </div>
            
            <div className="absolute bottom-4 text-center text-xs text-slate-400">
                AI can make mistakes. Consider checking important information.
            </div>
        </div>
      </div>
    </div>
  );
}
