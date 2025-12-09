'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import { storage } from '@/utils/storage';
import { Agent } from '@/types';
import { AGENTS } from '@/utils/constants';

export default function AgentsPage() {
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(true);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [newAgent, setNewAgent] = useState<Partial<Agent>>({ name: '', description: '', provider: 'Google', baseModelId: '' });

  useEffect(() => {
    const customAgents = storage.getAgents();
    setAgents([...customAgents, ...AGENTS]);
  }, []);

  const handleAddAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAgent.baseModelId || !newAgent.name) return;
    
    const agentToAdd: Agent = {
        id: crypto.randomUUID(),
        name: newAgent.name,
        description: newAgent.description || '',
        provider: 'Google',
        baseModelId: newAgent.baseModelId,
        contextWindow: 32000 // Default or fetch from base model
    };
    
    storage.addAgent(agentToAdd);
    setAgents([...storage.getAgents(), ...AGENTS]);
    setNewAgent({ name: '', description: '', provider: 'Google', baseModelId: '' });
  };

  const handleDeleteAgent = (id: string) => {
    if (AGENTS.some(a => a.id === id)) {
        alert("Cannot delete default agents.");
        return;
    }
    if (confirm('Are you sure you want to delete this agent?')) {
      storage.deleteAgent(id);
      setAgents([...storage.getAgents(), ...AGENTS]);
    }
  };

  const handleResetAgents = () => {
    if (confirm('Are you sure you want to reset all agents to default? This cannot be undone.')) {
      storage.resetAgents();
      setAgents([...AGENTS]);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <Sidebar isOpen={isLeftSidebarOpen} toggle={() => setIsLeftSidebarOpen(!isLeftSidebarOpen)} />
      
      <div className="flex-1 flex flex-col min-w-0 relative transition-all duration-300 overflow-y-auto">
        {!isLeftSidebarOpen && (
            <button 
                onClick={() => setIsLeftSidebarOpen(true)} 
                className="absolute left-4 top-4 z-20 p-2 bg-white/80 backdrop-blur-sm text-slate-600 hover:text-slate-900 rounded-lg shadow-sm border border-slate-200 transition-all hover:shadow-md"
            >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                    <path fillRule="evenodd" d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zm0 10.5a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75a.75.75 0 01-.75-.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10z" clipRule="evenodd" />
                </svg>
            </button>
        )}

        <div className="p-8 max-w-4xl mx-auto w-full">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-slate-800">Manage Agents</h1>
            <button
              onClick={handleResetAgents}
              className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-800 transition-colors"
            >
              Reset to Defaults
            </button>
          </div>

          {/* Add Agent Form */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-8">
            <h2 className="text-lg font-semibold text-slate-700 mb-4">Add New Agent</h2>
            <form onSubmit={handleAddAgent} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <select
                  value={newAgent.baseModelId || ''}
                  onChange={(e) => {
                    const selected = AGENTS.find(m => m.id === e.target.value);
                    setNewAgent({ 
                      ...newAgent, 
                      baseModelId: e.target.value,
                      name: newAgent.name || (selected ? selected.name : '') 
                    });
                  }}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none appearance-none bg-white"
                  required
                >
                  <option value="" disabled>Select Base Model</option>
                  {AGENTS.map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                  </svg>
                </div>
              </div>
              <input
                type="text"
                placeholder="Collection Name"
                value={newAgent.name}
                onChange={(e) => setNewAgent({ ...newAgent, name: e.target.value })}
                className="px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                required
              />
              <input
                type="text"
                placeholder="Description"
                value={newAgent.description}
                onChange={(e) => setNewAgent({ ...newAgent, description: e.target.value })}
                className="px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
              />
              <button
                type="submit"
                className="md:col-span-3 bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
              >
                Add Collection
              </button>
            </form>
          </div>

          {/* Agents List */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">Name</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">ID</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600">Description</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {agents.map((agent) => (
                  <tr key={agent.id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 text-slate-800 font-medium">{agent.name}</td>
                    <td className="px-6 py-4 text-slate-500 font-mono text-sm">{agent.id}</td>
                    <td className="px-6 py-4 text-slate-600">{agent.description}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDeleteAgent(agent.id)}
                        className="text-red-500 hover:text-red-700 text-sm font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {agents.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                      No agents found. Add one above.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
