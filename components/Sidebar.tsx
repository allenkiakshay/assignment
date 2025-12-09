'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { storage } from '@/utils/storage';
import { ChatSession } from '@/types';

interface SidebarProps {
  isOpen: boolean;
  toggle: () => void;
}

export default function Sidebar({ isOpen, toggle }: SidebarProps) {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const router = useRouter();
  const params = useParams();

  useEffect(() => {
    // Initial load
    setSessions(storage.getSessions());

    // Listen for storage changes (cross-tab or same-tab updates)
    const handleStorageChange = () => {
      setSessions(storage.getSessions());
    };

    window.addEventListener('storage', handleStorageChange);
    // Custom event for same-tab updates if needed, but for now we rely on mount/unmount or simple polling if needed.
    // A better way for same-tab is to export an event emitter from storage.ts, but let's keep it simple.
    // We can just poll every few seconds or rely on page navigation to refresh.
    
    const interval = setInterval(() => {
        const current = storage.getSessions();
        setSessions(prev => {
            if (JSON.stringify(current) !== JSON.stringify(prev)) {
                return current;
            }
            return prev;
        });
    }, 1000);

    return () => {
        window.removeEventListener('storage', handleStorageChange);
        clearInterval(interval);
    };
  }, []);

  const handleDeleteSession = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this chat?')) {
      storage.deleteSession(id);
      setSessions(storage.getSessions());
      if (params.id === id) {
        router.push('/chat');
      }
    }
  };

  return (
    <div 
      className={`${
        isOpen ? 'w-72' : 'w-0'
      } bg-slate-900 text-slate-300 flex flex-col transition-all duration-300 ease-in-out overflow-hidden shrink-0 border-r border-slate-800`}
    >
      <div className="p-5 border-b border-slate-800 flex justify-between items-center min-w-[18rem]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-900/20">
            AI
          </div>
          <h2 className="text-lg font-semibold text-white tracking-tight">Chat Workspace</h2>
        </div>
        <button 
          onClick={toggle}
          className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
            <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
          </svg>
        </button>
      </div>
      
      <div className="p-4 min-w-[18rem] space-y-2">
        <Link 
            href="/chat"
            className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all shadow-lg shadow-indigo-900/20 flex items-center justify-center gap-2 font-medium group"
        >
          <span className="group-hover:scale-110 transition-transform duration-200">+</span> New Chat
        </Link>
        <Link 
            href="/agents"
            className="w-full py-3 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl transition-all flex items-center justify-center gap-2 font-medium group border border-slate-700"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors">
            <path d="M7 8a3 3 0 100-6 3 3 0 000 6zM14.5 9a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM1.615 16.428a1.224 1.224 0 01-.569-1.175 6.002 6.002 0 0111.908 0c.058.467-.172.92-.57 1.174A9.953 9.953 0 017 18a9.953 9.953 0 01-5.385-1.572zM14.5 16h-.106c.07-.297.088-.611.048-.933a7.47 7.47 0 00-1.588-3.755 4.502 4.502 0 015.874 2.636.818.818 0 01-.36.98A14.45 14.45 0 0114.5 16z" />
          </svg>
          Manage Agents
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-2 min-w-[18rem] custom-scrollbar">
        <h3 className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 mt-2">
          Recent History
        </h3>
        <div className="space-y-1">
          {sessions.map((session) => (
            <Link
              key={session.id}
              href={`/chat/${session.id}`}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all truncate flex items-center gap-3 group relative pr-8 ${
                params.id === session.id 
                    ? 'bg-slate-800 text-white shadow-sm' 
                    : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={`w-4 h-4 transition-colors shrink-0 ${
                params.id === session.id ? 'text-indigo-400' : 'text-slate-500 group-hover:text-indigo-400'
              }`}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
              </svg>
              <span className="truncate flex-1">{session.title}</span>
              
              <button
                onClick={(e) => handleDeleteSession(e, session.id)}
                className="absolute right-2 p-1 text-slate-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                title="Delete chat"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.52.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 00-1.5.06l.3 7.5a.75.75 0 101.5-.06l-.3-7.5zm4.34.06a.75.75 0 10-1.5-.06l-.3 7.5a.75.75 0 101.5.06l.3-7.5z" clipRule="evenodd" />
                </svg>
              </button>
            </Link>
          ))}
          {sessions.length === 0 && (
            <div className="px-3 py-4 text-center text-xs text-slate-600">
                No history yet
            </div>
          )}
        </div>
      </div>

      <div className="p-4 border-t border-slate-800 min-w-[18rem]">
        <div className="space-y-1">
          <Link 
            href="/agents"
            className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-800 text-sm text-slate-300 transition-colors flex items-center gap-3"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
            </svg>
            Manage Agents
          </Link>
          <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-800 text-sm text-slate-300 transition-colors flex items-center gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 011.45.12l.773.774c.39.389.44 1.002.12 1.45l-.527.737c-.25.35-.272.806-.107 1.204.165.397.505.71.93.78l.893.15c.543.09.94.56.94 1.109v1.094c0 .55-.397 1.02-.94 1.11l-.893.149c-.425.07-.765.383-.93.78-.165.398-.143.854.107 1.204l.527.738c.32.447.269 1.06-.12 1.45l-.774.773a1.125 1.125 0 01-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.397.165-.71.505-.781.929l-.149.894c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.148-.894c-.071-.424-.384-.764-.781-.93-.398-.164-.854-.142-1.204.108l-.738.527c-.447.32-1.06.269-1.45-.12l-.773-.774a1.125 1.125 0 01-.12-1.45l.527-.737c.25-.35.273-.806.108-1.204-.165-.397-.505-.71-.93-.78l-.894-.15c-.542-.09-.94-.56-.94-1.109v-1.094c0-.55.398-1.02.94-1.11l.894-.149c.424-.07.765-.383.93-.78.165-.398.143-.854-.107-1.204l-.527-.738a1.125 1.125 0 01.12-1.45l.773-.773a1.125 1.125 0 011.45-.12l.737.527c.35.25.807.272 1.204.107.397-.165.71-.505.78-.929l.15-.894z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Settings
          </button>
        </div>
      </div>
    </div>
  );
}
