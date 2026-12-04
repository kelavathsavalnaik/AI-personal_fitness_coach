import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Sparkles,
  Bot,
  User,
  PlusCircle,
  AlertCircle,
  HelpCircle,
  Shield,
  Flame,
  Dumbbell,
  Apple,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ChatMessage } from '../types';

export const ChatPage: React.FC = () => {
  const { user, profile } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState('conv_default');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchHistory = async () => {
    try {
      const res = await api.getChatHistory(conversationId);
      if (res.messages && res.messages.length > 0) {
        setMessages(res.messages);
      } else {
        // Default assistant welcome
        setMessages([
          {
            id: 0,
            user_id: user?.id || 1,
            conversation_id: conversationId,
            role: 'assistant',
            message: `Hello ${user?.name || 'Athlete'}! I am your Virtual AI Personal Fitness Coach. I have your current biometrics and goals (${profile?.fitness_goal || 'General Fitness'}) loaded in context. How can I assist you with training, recovery, or nutrition today?`,
            created_at: new Date().toISOString(),
          },
        ]);
      }
    } catch (err) {
      console.error('Failed to load chat history:', err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [conversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || loading) return;

    setInputText('');

    // Optimistic user message addition
    const tempUserMsg: ChatMessage = {
      id: Date.now(),
      user_id: user?.id || 1,
      conversation_id: conversationId,
      role: 'user',
      message: text,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);
    setLoading(true);

    try {
      const res = await api.sendMessage(text, conversationId);
      const aiMsg: ChatMessage = {
        id: Date.now() + 1,
        user_id: user?.id || 1,
        conversation_id: conversationId,
        role: 'assistant',
        message: res.message,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: Date.now() + 1,
        user_id: user?.id || 1,
        conversation_id: conversationId,
        role: 'assistant',
        message: `I encountered an issue processing your request: ${err.message}. Please try again or rephrase your question.`,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleNewConversation = () => {
    const newId = `conv_${Date.now()}`;
    setConversationId(newId);
    setMessages([
      {
        id: 0,
        user_id: user?.id || 1,
        conversation_id: newId,
        role: 'assistant',
        message: `Started a fresh conversation! Ask me about form cues, progressive overload, pre-workout meals, or active recovery techniques.`,
        created_at: new Date().toISOString(),
      },
    ]);
  };

  const suggestedPrompts = [
    { label: 'Post-Workout Snack', prompt: 'What is the optimal post-workout meal or snack for my fitness goal?' },
    { label: 'Progressive Overload', prompt: 'How should I apply progressive overload safely with my current equipment?' },
    { label: 'Rest & Soreness', prompt: 'My hamstrings are sore from yesterday. Should I train today or do active recovery?' },
    { label: 'Form Correction', prompt: 'What are the top 3 cues to prevent lower back strain during squats or deadlifts?' },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-5rem)] max-w-5xl mx-auto p-4 md:p-6">
      {/* Context Bar */}
      <div className="flex items-center justify-between rounded-2xl bg-zinc-900/80 border border-zinc-800/80 px-4 py-2.5 mb-4 shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-zinc-950 font-bold">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white">Virtual AI Fitness Coach</span>
              <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.2 text-[10px] font-semibold text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live Context
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">
              {profile
                ? `Syncing ${profile.fitness_goal} • ${profile.fitness_level} • ${profile.equipment}`
                : 'Default general profile'}
            </p>
          </div>
        </div>

        <button
          onClick={handleNewConversation}
          className="flex items-center gap-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700/80 px-3 py-1.5 text-xs font-semibold text-zinc-300 transition-colors"
        >
          <PlusCircle className="h-3.5 w-3.5 text-emerald-400" />
          <span className="hidden sm:inline">New Conversation</span>
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold shadow-md ${
                  isUser
                    ? 'bg-gradient-to-tr from-emerald-500 to-teal-400 text-zinc-950'
                    : 'bg-zinc-800 text-emerald-400 border border-zinc-700'
                }`}
              >
                {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>

              <div
                className={`max-w-[85%] sm:max-w-xl rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  isUser
                    ? 'bg-emerald-600 text-white rounded-tr-none'
                    : 'bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-tl-none shadow-sm'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.message}</div>
                <div
                  className={`mt-1.5 text-[10px] ${
                    isUser ? 'text-emerald-200 text-right' : 'text-zinc-400'
                  }`}
                >
                  {msg.created_at ? new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                </div>
              </div>
            </div>
          );
        })}

        {/* Loading Bubble */}
        {loading && (
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-zinc-800 text-emerald-400 border border-zinc-700 text-xs font-bold">
              <Bot className="h-4 w-4" />
            </div>
            <div className="rounded-2xl rounded-tl-none bg-zinc-900 border border-zinc-800 px-4 py-3 text-sm text-zinc-400">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-bounce" />
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.2s]" />
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.4s]" />
                <span className="text-xs text-zinc-400 ml-2">Coach is thinking...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested prompts if few messages */}
      {messages.length <= 2 && (
        <div className="py-2">
          <p className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-2">
            Suggested Prompts:
          </p>
          <div className="flex flex-wrap gap-2">
            {suggestedPrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(p.prompt)}
                className="rounded-xl bg-zinc-900/90 border border-zinc-800 px-3 py-1.5 text-xs text-zinc-300 hover:border-emerald-500/40 hover:text-white transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Box */}
      <div className="mt-3 relative rounded-2xl border border-zinc-800 bg-zinc-900/90 p-2 shadow-xl backdrop-blur-md">
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask your coach anything (e.g., 'How can I increase my bench press with dumbbells?')..."
          rows={2}
          className="w-full resize-none bg-transparent px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
        />

        <div className="flex items-center justify-between border-t border-zinc-800/80 pt-2 px-2">
          <span className="text-[11px] text-zinc-400 flex items-center gap-1">
            <Shield className="h-3 w-3 text-emerald-400" /> Safe AI advice • Press Enter to send
          </span>

          <button
            onClick={() => handleSend()}
            disabled={!inputText.trim() || loading}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500 text-zinc-950 hover:bg-emerald-400 disabled:opacity-40 transition-all active:scale-95"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
