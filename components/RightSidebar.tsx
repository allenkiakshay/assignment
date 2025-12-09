'use client';

import { useState, useEffect } from 'react';
import { Agent } from '@/types';
import { storage } from '@/utils/storage';
import { AGENTS, PROVIDER_ICONS, AVAILABLE_MODELS } from '@/utils/constants';

interface RightSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  currentAgent?: Agent;
  attachedAgents?: Agent[];
  onSaveAgent: (agent: Agent) => void;
  onAttachAgent: (agent: Agent) => void;
}

export default function RightSidebar({ isOpen, onClose, currentAgent, attachedAgents = [], onSaveAgent, onAttachAgent }: RightSidebarProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [newAgent, setNewAgent] = useState<Partial<Agent>>({ name: '', description: '', provider: 'Google', baseModelId: '' });

  const handleCreateAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAgent.baseModelId || !newAgent.name) return;
    
    const agentToAdd: Agent = {
        id: crypto.randomUUID(),
        name: newAgent.name,
        description: newAgent.description || '',
        provider: newAgent.provider || 'Google',
        baseModelId: newAgent.baseModelId,
        contextWindow: 32000
    };
    
    // Attach to session instead of replacing primary
    onAttachAgent(agentToAdd);
    setIsCreating(false);
    setNewAgent({ name: '', description: '', provider: 'Google', baseModelId: '' });
  };

  return (
    <div className={`${
      isOpen ? 'w-80' : 'w-0'
    } bg-white border-l border-slate-200 shadow-xl transition-all duration-300 ease-in-out flex flex-col overflow-hidden shrink-0`}>
      {/* Header */}
      <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
        <h2 className="font-semibold text-slate-800">Chat Settings</h2>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
            <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* Current Agent Info */}
        {currentAgent && (
          <div>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Primary Agent</h3>
            <div className="w-full text-left px-4 py-3 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-indigo-100 text-indigo-600">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={currentAgent.provider === 'Google' ? 'currentColor' : 'none'} stroke={currentAgent.provider === 'Google' ? 'none' : 'currentColor'} strokeWidth={currentAgent.provider === 'Google' ? 0 : 1.5} className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d={PROVIDER_ICONS[currentAgent.provider]} />
                  </svg>
                </div>
                <div>
                  <div className="font-medium">{currentAgent.name}</div>
                  <div className="text-xs opacity-70">{currentAgent.description}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Attached Agents List */}
        {attachedAgents.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Attached Agents</h3>
            <div className="space-y-2">
              {attachedAgents.map(agent => (
                <div key={agent.id} className="w-full text-left px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-600 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-100 text-slate-500">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={agent.provider === 'Google' ? 'currentColor' : 'none'} stroke={agent.provider === 'Google' ? 'none' : 'currentColor'} strokeWidth={agent.provider === 'Google' ? 0 : 1.5} className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d={PROVIDER_ICONS[agent.provider]} />
                      </svg>
                    </div>
                    <div>
                      <div className="font-medium">{agent.name}</div>
                      <div className="text-xs opacity-70">{agent.description}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Add New Agent Section */}
        <div className="pt-4 border-t border-slate-100">
            {!isCreating ? (
                <button
                    onClick={() => setIsCreating(true)}
                    className="w-full py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-colors flex items-center justify-center gap-2 font-medium text-sm"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                        <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
                    </svg>
                    Add Secondary Agent
                </button>
            ) : (
                <form onSubmit={handleCreateAgent} className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <h4 className="font-medium text-slate-800 text-sm">New Agent Details</h4>
                    
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Name</label>
                        <input
                            type="text"
                            value={newAgent.name}
                            onChange={e => setNewAgent({...newAgent, name: e.target.value})}
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                            placeholder="My Custom Agent"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Provider</label>
                        <select
                            value={newAgent.provider}
                            onChange={e => {
                                const newProvider = e.target.value;
                                const defaultModel = AVAILABLE_MODELS[newProvider as keyof typeof AVAILABLE_MODELS]?.[0]?.id || '';
                                setNewAgent({...newAgent, provider: newProvider, baseModelId: defaultModel});
                            }}
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        >
                            <option value="Google">Google</option>
                            <option value="AWS Bedrock">AWS Bedrock</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Model ID / ARN</label>
                        <select
                            value={newAgent.baseModelId}
                            onChange={e => setNewAgent({...newAgent, baseModelId: e.target.value})}
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                            required
                        >
                            <option value="" disabled>Select a model</option>
                            {AVAILABLE_MODELS[newAgent.provider as keyof typeof AVAILABLE_MODELS]?.map(model => (
                                <option key={model.id} value={model.id}>
                                    {model.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Description</label>
                        <textarea
                            value={newAgent.description}
                            onChange={e => setNewAgent({...newAgent, description: e.target.value})}
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
                            placeholder="Optional description"
                            rows={3}
                        />
                    </div>

                    <div className="flex gap-2 pt-2">
                        <button
                            type="button"
                            onClick={() => setIsCreating(false)}
                            className="flex-1 py-2 px-3 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm hover:bg-slate-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="flex-1 py-2 px-3 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200"
                        >
                            Save
                        </button>
                    </div>
                </form>
            )}
        </div>
      </div>
    </div>
  );
}
