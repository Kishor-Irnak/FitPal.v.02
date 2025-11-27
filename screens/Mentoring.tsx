import React, { useState, useEffect, useRef } from 'react';
import { Send, User as UserIcon, Bot, ChevronLeft } from 'lucide-react';
import { ChatMessage } from '../types';
import { getGeminiChatResponse } from '../services/gemini';

interface MentoringProps {
    onBack: () => void;
}

export const Mentoring: React.FC<MentoringProps> = ({ onBack }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'model',
      text: "Don't worry about missing one day at the gym. Get well soon! 💪",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const replyText = await getGeminiChatResponse(input);

    const modelMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: replyText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, modelMsg]);
    setIsLoading(false);
  };

  return (
    <div className="h-full w-full flex flex-col bg-background relative">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 flex items-center justify-between bg-surface/50 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-4">
             <button onClick={onBack} className="p-2 bg-surfaceLight rounded-full">
                <ChevronLeft size={20}/>
             </button>
             <div className="flex items-center gap-3">
                 <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-black font-bold text-xl relative">
                     F
                     <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-background rounded-full"></span>
                 </div>
                 <div>
                     <h3 className="font-semibold">FitPal Coach</h3>
                     <p className="text-xs text-primary">Online</p>
                 </div>
             </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 no-scrollbar">
        <div className="text-center text-xs text-textMuted my-4">Today, 11:08 PM</div>
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex max-w-[80%] gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs ${msg.role === 'user' ? 'bg-surfaceLight' : 'bg-primary text-black'}`}>
                    {msg.role === 'user' ? <UserIcon size={14}/> : <Bot size={16}/>}
                </div>
                <div>
                    <div
                        className={`p-4 rounded-2xl text-sm leading-relaxed ${
                        msg.role === 'user'
                            ? 'bg-surfaceLight text-white rounded-tr-none'
                            : 'bg-primary text-black rounded-tl-none font-medium'
                        }`}
                    >
                        {msg.text}
                    </div>
                     <span className={`text-[10px] text-textMuted mt-1 block ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                     </span>
                </div>
            </div>
          </div>
        ))}
        {isLoading && (
            <div className="flex w-full justify-start">
                 <div className="flex max-w-[80%] gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary text-black flex items-center justify-center flex-shrink-0">
                         <Bot size={16}/>
                    </div>
                    <div className="bg-primary/20 p-4 rounded-2xl rounded-tl-none flex items-center gap-1">
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-75"></div>
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-150"></div>
                    </div>
                 </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-background mb-20"> {/* Margin bottom for BottomNav */}
        <div className="flex items-center gap-3 bg-surfaceLight rounded-full px-2 py-2 pr-2 border border-white/10">
            <button className="p-2 text-textMuted hover:text-white transition-colors">
                <span className="text-xl">😊</span>
            </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type Here..."
            className="flex-1 bg-transparent border-none outline-none text-white text-sm placeholder-textMuted"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-black hover:bg-primaryDark transition-colors disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 active:scale-95"
          >
            <Send size={18} className="ml-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
