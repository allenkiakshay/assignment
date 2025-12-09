'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import RightSidebar from '@/components/RightSidebar';
import ChatWindow from '@/components/ChatWindow';
import { storage } from '@/utils/storage';
import { ChatSession, Message } from '@/types';
import { AGENTS } from '@/utils/constants';

export default function ChatSessionPage() {
  const params = useParams();
  const router = useRouter();
  const [session, setSession] = useState<ChatSession | null>(null);
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(true);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false);
  const processingMessageIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (params.id) {
      const currentSession = storage.getSession(params.id as string);
      if (currentSession) {
        setSession(currentSession);
      } else {
        router.push('/chat');
      }
    }
  }, [params.id, router]);

  const handleSaveAgent = (agent: any) => {
    if (!session) return;
    
    const updatedSession = { ...session, agentConfig: agent, model: agent.id };
    setSession(updatedSession);
    storage.updateSession(session.id, { agentConfig: agent, model: agent.id });
  };

  const handleAttachAgent = (agent: any) => {
    if (!session) return;
    
    // Check if already attached
    if (session.attachedAgents?.some(a => a.id === agent.id)) {
        return;
    }

    const updatedAttachedAgents = [...(session.attachedAgents || []), agent];
    const updatedSession = { ...session, attachedAgents: updatedAttachedAgents };
    setSession(updatedSession);
    storage.updateSession(session.id, { attachedAgents: updatedAttachedAgents });
  };

  const agents = storage.getAgents();
  const currentAgent = session?.agentConfig || agents.find(m => m.id === session?.model) || AGENTS.find(m => m.id === session?.model);

  // Handle AI responses
  useEffect(() => {
    if (!session || session.messages.length === 0) return;

    const lastMessage = session.messages[session.messages.length - 1];
    
    if (lastMessage.role === 'user' && processingMessageIdRef.current !== lastMessage.id) {
      processingMessageIdRef.current = lastMessage.id;

      const fetchAIResponse = async () => {
        const aiMessageId = crypto.randomUUID();
        const aiMessage: Message = {
          id: aiMessageId,
          role: 'assistant',
          content: '',
          timestamp: Date.now(),
          model: session.model
        };

        setSession(prev => {
            if (!prev) return null;
            return {
                ...prev,
                messages: [...prev.messages, aiMessage]
            };
        });

        let fullPrimaryResponse = '';

        try {
            const history = session.messages.slice(0, -1).map(msg => ({
              role: msg.role === 'user' ? 'user' : 'model',
              parts: [{ text: msg.content }]
            }));

            const agents = storage.getAgents();
            const currentAgent = agents.find(m => m.id === session.model) || AGENTS.find(m => m.id === session.model);
            
            if (!currentAgent) {
                throw new Error(`Agent not found: ${session.model}`);
            }

            const systemInstruction = session.systemPrompt || currentAgent.description || '';
            const apiModelId = currentAgent.baseModelId || currentAgent.id;

            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    modelId: apiModelId,
                    prompt: lastMessage.content,
                    history: history,
                    systemInstruction
                })
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ error: response.statusText }));
                throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
            }
            if (!response.body) throw new Error('No response body');

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let accumulatedContent = '';
            let buffer = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                
                const chunk = decoder.decode(value, { stream: true });
                buffer += chunk;
                
                const lines = buffer.split('\n');
                buffer = lines.pop() || ''; 
                
                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        try {
                            const data = JSON.parse(line.slice(6));
                            if (data.text) {
                                accumulatedContent += data.text;
                                
                                setSession(prev => {
                                    if (!prev) return null;
                                    const newMessages = [...prev.messages];
                                    const msgIndex = newMessages.findIndex(m => m.id === aiMessageId);
                                    if (msgIndex !== -1) {
                                        newMessages[msgIndex] = {
                                            ...newMessages[msgIndex],
                                            content: accumulatedContent
                                        };
                                    }
                                    return { ...prev, messages: newMessages };
                                });
                            }
                        } catch (e) {
                            console.error('Error parsing SSE data', e);
                        }
                    }
                }
            }
            
            fullPrimaryResponse = accumulatedContent;
            storage.addMessage(session.id, { ...aiMessage, content: accumulatedContent });

            // Handle Attached Agents with Intelligent Routing
            if (session.attachedAgents && session.attachedAgents.length > 0) {
                // 1. Router Step: Decide which agents to run
                let selectedAgents = session.attachedAgents;
                
                try {
                    const agentDescriptions = session.attachedAgents.map(a => `- ${a.name}: ${a.description}`).join('\n');
                    const routerPrompt = `
Analyze the conversation below and the list of available attached agents.
Identify which of these agents are highly relevant (alignment > 90%) to provide specific, valuable, and supplementary input to the conversation.
Do not select agents that would just repeat the primary response.
Return ONLY a JSON array of the exact names of the selected agents. Example: ["Agent Name 1", "Agent Name 2"].
If no agents are strictly necessary or relevant, return an empty array [].

Conversation:
User: ${lastMessage.content}
Primary Assistant: ${fullPrimaryResponse}

Available Agents:
${agentDescriptions}
`;

                    const routerResponse = await fetch('/api/chat', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            modelId: session.model, // Use current model for routing
                            prompt: routerPrompt,
                            history: [], // No history needed for routing decision, just the context provided in prompt
                            systemInstruction: 'You are an intelligent agent orchestration router. Output only valid JSON.'
                        })
                    });

                    if (routerResponse.ok && routerResponse.body) {
                        const routerReader = routerResponse.body.getReader();
                        let routerContent = '';
                        
                        while (true) {
                            const { done, value } = await routerReader.read();
                            if (done) break;
                            const chunk = decoder.decode(value, { stream: true });
                            const lines = chunk.split('\n');
                            for (const line of lines) {
                                if (line.startsWith('data: ')) {
                                    try {
                                        const data = JSON.parse(line.slice(6));
                                        if (data.text) routerContent += data.text;
                                    } catch (e) {}
                                }
                            }
                        }

                        // Extract JSON array from response (handling potential markdown code blocks)
                        // Using [\s\S] instead of dot with /s flag for compatibility
                        const jsonMatch = routerContent.match(/\[[\s\S]*\]/);
                        if (jsonMatch) {
                            const parsedNames = JSON.parse(jsonMatch[0]);
                            if (Array.isArray(parsedNames)) {
                                selectedAgents = session.attachedAgents.filter(a => parsedNames.includes(a.name));
                                console.log('Router selected agents:', parsedNames);
                            }
                        } else {
                             // Fallback: if parsing fails, run none or all? Let's run none to be safe/quiet, or log error.
                             console.warn('Router failed to return valid JSON, skipping attached agents.', routerContent);
                             selectedAgents = [];
                        }
                    }
                } catch (routerError) {
                    console.error('Router error:', routerError);
                    // On error, maybe fallback to running none to avoid noise
                    selectedAgents = [];
                }

                // 2. Execution Step: Run selected agents
                const updatedHistory = [
                    ...history,
                    { role: 'user', parts: [{ text: lastMessage.content }] },
                    { role: 'model', parts: [{ text: fullPrimaryResponse }] }
                ];

                for (const agent of selectedAgents) {
                    const agentMessageId = crypto.randomUUID();
                    const agentMessage: Message = {
                        id: agentMessageId,
                        role: 'assistant',
                        content: '',
                        timestamp: Date.now(),
                        model: agent.name
                    };

                    setSession(prev => {
                        if (!prev) return null;
                        return {
                            ...prev,
                            messages: [...prev.messages, agentMessage]
                        };
                    });

                    try {
                        const agentResponse = await fetch('/api/chat', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                modelId: agent.baseModelId || agent.id,
                                prompt: "Please review the above conversation and provide your input based on your expertise.", // Generic prompt for attached agent
                                history: updatedHistory,
                                systemInstruction: agent.description || ''
                            })
                        });

                        if (!agentResponse.ok) throw new Error('Attached agent failed');
                        if (!agentResponse.body) throw new Error('No response body');

                        const agentReader = agentResponse.body.getReader();
                        let agentAccumulatedContent = '';
                        let agentBuffer = '';

                        while (true) {
                            const { done, value } = await agentReader.read();
                            if (done) break;
                            
                            const chunk = decoder.decode(value, { stream: true });
                            agentBuffer += chunk;
                            
                            const lines = agentBuffer.split('\n');
                            agentBuffer = lines.pop() || ''; 
                            
                            for (const line of lines) {
                                if (line.startsWith('data: ')) {
                                    try {
                                        const data = JSON.parse(line.slice(6));
                                        if (data.text) {
                                            agentAccumulatedContent += data.text;
                                            
                                            setSession(prev => {
                                                if (!prev) return null;
                                                const newMessages = [...prev.messages];
                                                const msgIndex = newMessages.findIndex(m => m.id === agentMessageId);
                                                if (msgIndex !== -1) {
                                                    newMessages[msgIndex] = {
                                                        ...newMessages[msgIndex],
                                                        content: agentAccumulatedContent
                                                    };
                                                }
                                                return { ...prev, messages: newMessages };
                                            });
                                        }
                                    } catch (e) {
                                        console.error('Error parsing SSE data', e);
                                    }
                                }
                            }
                        }
                        
                        storage.addMessage(session.id, { ...agentMessage, content: agentAccumulatedContent });

                    } catch (agentError) {
                        console.error(`Error from attached agent ${agent.name}:`, agentError);
                        setSession(prev => {
                            if (!prev) return null;
                            const newMessages = [...prev.messages];
                            const msgIndex = newMessages.findIndex(m => m.id === agentMessageId);
                            if (msgIndex !== -1) {
                                newMessages[msgIndex] = {
                                    ...newMessages[msgIndex],
                                    content: `⚠️ Error from ${agent.name}`
                                };
                            }
                            return { ...prev, messages: newMessages };
                        });
                    }
                }
            }

        } catch (error: any) {
            console.error('Error fetching AI response:', error);
            
            let errorMessage = "Sorry, I encountered an error. Please try again.";
            if (error.message?.includes('429') || error.message?.includes('Too Many Requests')) {
                errorMessage = "⚠️ Rate limit exceeded. Please wait a moment before trying again.";
            } else if (error.message?.includes('503')) {
                errorMessage = "⚠️ The AI service is currently overloaded. Please try again later.";
            }

            setSession(prev => {
                if (!prev) return null;
                const newMessages = [...prev.messages];
                const msgIndex = newMessages.findIndex(m => m.id === aiMessageId);
                if (msgIndex !== -1) {
                    newMessages[msgIndex] = {
                        ...newMessages[msgIndex],
                        content: errorMessage
                    };
                }
                return { ...prev, messages: newMessages };
            });
        }
      };

      fetchAIResponse();
    }
  }, [session]);

  const handleSendMessage = (content: string) => {
    if (!session) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: Date.now()
    };

    const updatedSession = {
      ...session,
      messages: [...session.messages, userMessage]
    };
    setSession(updatedSession);
    
    storage.addMessage(session.id, userMessage);
  };

  if (!session) return null;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <Sidebar isOpen={isLeftSidebarOpen} toggle={() => setIsLeftSidebarOpen(!isLeftSidebarOpen)} />
      
      <div className="flex-1 flex flex-col min-w-0 relative transition-all duration-300 h-full overflow-hidden">
        {!isLeftSidebarOpen && (
            <button 
                onClick={() => setIsLeftSidebarOpen(true)} 
                className="absolute left-4 top-4 z-20 p-2 bg-white/80 backdrop-blur-sm text-slate-600 hover:text-slate-900 rounded-lg shadow-sm border border-slate-200 transition-all hover:shadow-md"
                title="Open Sidebar"
            >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                    <path fillRule="evenodd" d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zm0 10.5a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75a.75.75 0 01-.75-.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10z" clipRule="evenodd" />
                </svg>
            </button>
        )}

        <ChatWindow 
          session={session} 
          onSendMessage={handleSendMessage} 
          onToggleSettings={() => setIsRightSidebarOpen(!isRightSidebarOpen)}
        />
      </div>
      
      <RightSidebar 
        isOpen={isRightSidebarOpen} 
        onClose={() => setIsRightSidebarOpen(false)}
        currentAgent={currentAgent}
        attachedAgents={session.attachedAgents}
        onSaveAgent={handleSaveAgent}
        onAttachAgent={handleAttachAgent}
      />
    </div>
  );
}
