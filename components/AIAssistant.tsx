
import React, { useState, useRef, useEffect } from 'react';
import { Video, ChatMessage } from '../types.ts';
import { X, Send, Sparkles, LayoutPanelTop } from 'lucide-react';
import { getAIInsight, getVideoSummary } from '../services/geminiService.ts';

interface AIAssistantProps {
  video: Video;
  onClose: () => void;
}

const AIAssistant: React.FC<AIAssistantProps> = ({ video, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initial welcome message and summary fetch
    const initChat = async () => {
      setMessages([
        {
          id: 'welcome',
          text: `Hey! I'm Yola. I'm analyzing @${video.author.username}'s video for you right now...`,
          sender: 'ai',
          timestamp: Date.now(),
        },
      ]);
      
      setIsSummarizing(true);
      const summary = await getVideoSummary(video);
      setIsSummarizing(false);
      
      if (summary) {
        setMessages(prev => [...prev, {
          id: 'summary-' + video.id,
          text: summary,
          sender: 'ai',
          timestamp: Date.now(),
        }]);
      } else {
        setMessages(prev => [...prev, {
          id: 'summary-fail',
          text: "I couldn't generate a full digest, but I'm ready to chat about this video! What's on your mind?",
          sender: 'ai',
          timestamp: Date.now(),
        }]);
      }
    };

    initChat();
  }, [video.id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, isSummarizing]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const aiResponseText = await getAIInsight(video, input);
    
    const aiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      text: aiResponseText || "I'm a bit lost, could you ask that again?",
      sender: 'ai',
      timestamp: Date.now(),
    };

    setIsTyping(false);
    setMessages(prev => [...prev, aiMsg]);
  };

  return (
    <div className="absolute right-0 top-0 bottom-0 w-full md:w-80 bg-zinc-900/95 backdrop-blur-xl z-50 flex flex-col border-l border-zinc-800 animate-in slide-in-from-right duration-300 shadow-2xl">
      <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/50">
        <div className="flex items-center gap-2">
            <div className="bg-rose-500/10 p-1.5 rounded-lg">
                <Sparkles className="text-rose-500" size={18} />
            </div>
            <h2 className="font-bold text-white text-sm tracking-tight">Yola AI Insights</h2>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors">
          <X size={20} />
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[90%] rounded-2xl p-3 text-sm ${
              msg.sender === 'user' 
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-900/20' 
                : 'bg-zinc-800 text-zinc-200 border border-zinc-700/50'
            }`}>
              {/* Simple Markdown-ish Rendering for Summary */}
              <div className="whitespace-pre-wrap leading-relaxed">
                {msg.text.split('\n').map((line, i) => (
                    <div key={i} className={line.startsWith('**') ? 'font-bold text-rose-400 mt-2 mb-1 text-xs uppercase tracking-wider' : ''}>
                        {line.replace(/\*\*/g, '')}
                    </div>
                ))}
              </div>
            </div>
          </div>
        ))}
        {(isTyping || isSummarizing) && (
          <div className="flex justify-start">
            <div className="bg-zinc-800/50 border border-zinc-700/50 rounded-2xl px-4 py-3 flex items-center gap-3">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-bounce"></div>
              </div>
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                {isSummarizing ? 'Crunching Metadata...' : 'Yola is thinking...'}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-zinc-800 bg-zinc-900/80">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask anything about this video..."
            className="w-full bg-zinc-800 border border-zinc-700/50 rounded-xl py-3 px-4 pr-12 text-sm focus:ring-2 focus:ring-rose-500 focus:bg-zinc-700/50 outline-none transition-all placeholder:text-zinc-600"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isTyping || isSummarizing}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-rose-500 disabled:text-zinc-700 transition-all hover:scale-110 active:scale-95"
          >
            <Send size={18} />
          </button>
        </div>
        <div className="flex items-center justify-center gap-1.5 mt-3 opacity-40">
            <LayoutPanelTop size={10} />
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-zinc-400">Powered by Gemini AI</p>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
