'use client';

import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message, ChatSession } from '@/types';
import { PROVIDER_ICONS } from '@/utils/constants';
import { storage } from '@/utils/storage';

interface ChatWindowProps {
  session: ChatSession;
  onSendMessage: (content: string) => void;
  onToggleSettings: () => void;
}

export default function ChatWindow({ session, onSendMessage, onToggleSettings }: ChatWindowProps) {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [currentAgentProvider, setCurrentAgentProvider] = useState('Google');

  useEffect(() => {
    const agents = storage.getAgents();
    const agent = agents.find(m => m.id === session.model);
    if (agent) {
      setCurrentAgentProvider(agent.provider);
    }
  }, [session.model]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [session.messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    
    onSendMessage(inputValue);
    setInputValue('');
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-50 h-full overflow-hidden">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={currentAgentProvider === 'Google' ? 'currentColor' : 'none'} stroke={currentAgentProvider === 'Google' ? 'none' : 'currentColor'} strokeWidth={currentAgentProvider === 'Google' ? 0 : 1.5} className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d={PROVIDER_ICONS[currentAgentProvider]}/>
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-800 tracking-tight">{session.title}</h1>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-medium text-slate-500">Online & Ready ({session.model})</span>
            </div>
          </div>
        </div>
        <button 
          onClick={onToggleSettings}
          className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 12.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 18.75a.75.75 0 110-1.5.75.75 0 010 1.5z" />
          </svg>
        </button>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
        {session.messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <p>Start the conversation...</p>
            </div>
        )}
        {session.messages.filter(m => m.role !== 'system').map((message) => (
          <div
            key={message.id}
            className={`flex items-end gap-3 ${
              message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            {/* Avatar */}
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-sm ${
              message.role === 'user' ? 'bg-indigo-600 text-white' : 
              message.role === 'system' ? 'bg-amber-100 text-amber-600 border border-amber-200' :
              'bg-white text-indigo-600 border border-slate-200'
            }`}>
              {message.role === 'user' ? (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd" />
                </svg>
              ) : message.role === 'system' ? (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path d="M16.5 7.5h-9v9h9v-9z" />
                  <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm-1.5 5.25h3v1.5h-3v-1.5zm0 3h3v1.5h-3v-1.5zm0 3h3v1.5h-3v-1.5z" clipRule="evenodd" />
                </svg>
              )}
            </div>

            {/* Message Bubble */}
            <div className={`flex flex-col max-w-[75%] ${
              message.role === 'user' ? 'items-end' : 'items-start'
            }`}>
              <div
                className={`px-5 py-3.5 rounded-2xl shadow-sm text-[15px] leading-relaxed ${
                  message.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-br-sm'
                    : message.isVerification
                    ? 'bg-emerald-50 text-slate-700 border border-emerald-100 rounded-bl-sm'
                    : message.role === 'system'
                    ? 'bg-amber-50 text-slate-700 border border-amber-100 rounded-bl-sm italic'
                    : 'bg-white text-slate-700 border border-slate-200 rounded-bl-sm'
                }`}
              >
                {message.isVerification && (
                  <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-emerald-600 uppercase tracking-wider">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                      <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
                    </svg>
                    Verification
                  </div>
                )}
                <div className={`prose prose-sm max-w-none break-words ${
                    message.role === 'user' 
                      ? 'prose-invert prose-p:text-white prose-headings:text-white prose-strong:text-white prose-code:text-white prose-ul:text-white prose-ol:text-white' 
                      : 'prose-slate'
                  }`}>
                  <ReactMarkdown 
                    remarkPlugins={[remarkGfm]}
                    components={{
                      pre: ({node, ...props}) => (
                        <div className="overflow-auto w-full my-2 bg-slate-800 rounded-lg p-2">
                          <pre {...props} className="bg-transparent p-0 m-0" />
                        </div>
                      ),
                      code: ({node, ...props}) => (
                        <code {...props} className={`${props.className} bg-black/10 rounded px-1 py-0.5`} />
                      )
                    }}
                  >
                    {message.content}
                  </ReactMarkdown>
                </div>
              </div>
              <div className={`mt-1.5 flex items-center gap-2 text-[10px] font-medium text-slate-400 ${
                message.role === 'user' ? 'justify-end' : 'justify-start'
              }`}>
                {(message.role === 'assistant' || message.role === 'system') && (
                  <span className="uppercase tracking-wider text-indigo-400">{message.model}</span>
                )}
                <span>{formatTime(message.timestamp)}</span>
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-6 bg-white border-t border-slate-200 shrink-0">
        <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto relative flex items-center gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Type your message..."
              className="w-full py-3.5 pl-5 pr-12 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800 placeholder-slate-400 shadow-sm"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {/* Optional: Add attachment or other icons here */}
            </div>
          </div>
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="p-3.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-200 hover:shadow-indigo-300 flex items-center justify-center group"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 group-hover:translate-x-0.5 transition-transform">
              <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
            </svg>
          </button>
        </form>
        <div className="text-center mt-3">
          <p className="text-xs text-slate-400 font-medium">AI can make mistakes. Consider checking important information.</p>
        </div>
      </div>
    </div>
  );
}
