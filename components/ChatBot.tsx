
import React, { useEffect, useRef } from 'react';
import { ChatMessage } from '../types';
import { chatWithChef } from '../services/geminiService';

interface ChatBotProps {
  isInline?: boolean;
  name?: string;
  initialMessage?: string;
  placeholder?: string;
}

const ChatBot: React.FC<ChatBotProps> = ({ 
  isInline = false, 
  name = "Fiza", 
  initialMessage = "Hello! I am your culinary assistant. Ask me anything about cooking, ingredient substitutes, or recipe tips!",
  placeholder = "Ask the chef anything..."
}) => {
  const [isOpen, setIsOpen] = React.useState(isInline);
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    { role: 'model', text: initialMessage }
  ]);
  const [input, setInput] = React.useState('');
  const [isTyping, setIsTyping] = React.useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  // Handle click outside to close for floating mode
  useEffect(() => {
    if (isInline || !isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (chatContainerRef.current && !chatContainerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    // Use a small timeout to avoid the opening click triggering the close
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
    }, 0);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, isInline]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);

    // Easter egg check
    if (userMsg.toLowerCase() === 'love you 3000') {
      setTimeout(() => {
        setMessages(prev => [...prev, { role: 'model', text: 'Love you 3000' }]);
      }, 500);
      return;
    }

    setIsTyping(true);

    try {
      const response = await chatWithChef(messages, userMsg);
      setMessages(prev => [...prev, { role: 'model', text: response || 'I apologize, I am unable to answer that right now.' }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: 'Oops! Something went wrong. Please try again.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  const renderMessage = (text: string) => {
    return text.split('\n').map((line, i) => {
      const parts = line.split(/(\*\*.*?\*\*)/g);
      const formattedLine = parts.map((part, j) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={j} className="font-extrabold text-orange-900">{part.slice(2, -2)}</strong>;
        }
        return part;
      });

      const isBullet = line.trim().startsWith('* ') || line.trim().startsWith('- ');
      const isNumbered = /^\d+\.\s/.test(line.trim());

      return (
        <div key={i} className={`${isBullet || isNumbered ? 'ml-2 py-0.5' : 'py-0.5'} min-h-[1.25rem]`}>
          {formattedLine}
        </div>
      );
    });
  };

  const chatWindow = (
    <div 
      ref={chatContainerRef}
      className={`${isInline ? 'w-full h-[550px]' : 'w-[320px] sm:w-[450px] h-[550px] sm:h-[600px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)]'} bg-white rounded-3xl flex flex-col overflow-hidden border border-gray-100 animate-in slide-in-from-bottom-4 duration-300 relative`}
    >
      <div className="bg-gray-900 p-4 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-orange-500 flex items-center justify-center text-white font-bold text-lg shadow-inner">
            {isInline ? '🥘' : '👩‍🍳'}
          </div>
          <div>
            <h3 className="text-white font-bold text-sm tracking-wide">{name}</h3>
            <span className="text-gray-400 text-[10px] uppercase tracking-wider">{isInline ? 'Expert Culinary Service' : 'Personal AI Chef'}</span>
          </div>
        </div>
        {!isInline && (
          <button 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsOpen(false);
            }} 
            className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-white/10 rounded-xl touch-manipulation"
            title="Close Chat"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4 bg-gray-50/50 scroll-smooth">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[92%] px-4 py-3 rounded-2xl text-[13px] shadow-sm ${
              msg.role === 'user' 
                ? 'bg-orange-500 text-white rounded-tr-none' 
                : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none font-medium'
            }`}>
              {renderMessage(msg.text)}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white px-5 py-3 rounded-2xl rounded-tl-none shadow-sm border border-gray-100 flex gap-1.5 items-center">
              <div className="w-1.5 h-1.5 bg-orange-400 rounded-full animate-bounce"></div>
              <div className="w-1.5 h-1.5 bg-orange-400 rounded-full animate-bounce delay-75"></div>
              <div className="w-1.5 h-1.5 bg-orange-400 rounded-full animate-bounce delay-150"></div>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-100 flex gap-2 shrink-0">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder}
          className="flex-1 px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-orange-500 focus:bg-white focus:border-orange-500 transition-all outline-none"
          autoFocus={isOpen && !isInline}
        />
        <button 
          type="submit"
          disabled={isTyping || !input.trim()}
          className="p-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-all disabled:opacity-50 shadow-md shadow-orange-100 flex items-center justify-center min-w-[44px]"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        </button>
      </form>
    </div>
  );

  if (isInline) {
    return chatWindow;
  }

  return (
    <div className="fixed bottom-6 right-6 z-[100]">
      {isOpen ? chatWindow : (
        <div className="flex flex-col items-end gap-3">
          <div className="bg-white px-5 py-2.5 rounded-2xl shadow-xl border border-gray-100 text-xs font-bold text-gray-800 animate-bounce tracking-tight">
            Chat with {name}! 👋
          </div>
          <button 
            onClick={() => setIsOpen(true)}
            className="w-16 h-16 bg-orange-500 text-white rounded-2xl shadow-2xl hover:bg-orange-600 transition-all hover:-translate-y-1.5 flex items-center justify-center group active:scale-90"
          >
            <span className="text-3xl group-hover:scale-110 transition-transform">👩‍🍳</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default ChatBot;
