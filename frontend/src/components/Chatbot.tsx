import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Send, X, Bot, Loader2, Minimize2 } from 'lucide-react';
import api from '../utils/api';
import { useStore } from '../store/store';

interface Message {
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

const Chatbot = () => {
  const { isAuthenticated } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { text: "Hi! I'm your AI Financial Advisor. Ask me anything about your performance or budget.", sender: 'bot', timestamp: new Date() }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading || !isAuthenticated) return;

    const userMessage: Message = { text: input, sender: 'user', timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await api.post('/game/chat', { message: input });
      const botMessage: Message = { text: res.data.reply, sender: 'bot', timestamp: new Date() };
      setMessages(prev => [...prev, botMessage]);
    } catch (err) {
      setMessages(prev => [...prev, { text: "Sorry, I'm having trouble analyzing the data right now.", sender: 'bot', timestamp: new Date() }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-[20px] right-[20px] z-[9999]" id="ai-chatbot-wrapper">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 100 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 100 }}
            className="glass-panel w-[380px] h-[550px] bg-slate-900 border border-slate-700 shadow-3xl rounded-[2.5rem] flex flex-col mb-4 overflow-hidden"
          >
            {/* Header */}
            <div className="p-6 bg-gradient-to-r from-primary/20 to-blue-500/10 border-b border-slate-700/50 flex justify-between items-center shrink-0">
               <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary rounded-xl text-white shadow-xl shadow-primary/20 animate-pulse">
                     <Bot className="w-5 h-5" />
                  </div>
                  <div>
                     <h3 className="text-sm font-black text-white uppercase tracking-tighter">AI Advisor Chat</h3>
                     <span className="text-[10px] text-emerald-400 font-bold tracking-widest uppercase">Live Financial System</span>
                  </div>
               </div>
               <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-white transition-all">
                  <Minimize2 className="w-5 h-5" />
               </button>
            </div>

            {/* Messages Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar bg-slate-900/40">
               {!isAuthenticated ? (
                 <div className="h-full flex flex-col items-center justify-center text-center p-4">
                    <div className="p-4 bg-rose-500/10 rounded-full mb-4">
                       <X className="w-8 h-8 text-rose-500" />
                    </div>
                    <h4 className="text-white font-black text-sm uppercase tracking-tighter mb-2">Access Restricted</h4>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">Please sign in to your SmartSpend account to unlock the AI Financial Advisor's insights and performance analysis.</p>
                 </div>
               ) : (
                 <>
                   {messages.map((m, i) => (
                     <motion.div
                       key={i}
                       initial={{ opacity: 0, y: 10, x: m.sender === 'user' ? 20 : -20 }}
                       animate={{ opacity: 1, y: 0, x: 0 }}
                       className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                     >
                       <div className={`max-w-[85%] px-5 py-3.5 rounded-3xl text-xs font-medium leading-relaxed shadow-sm ${
                         m.sender === 'user' 
                           ? 'bg-primary text-white rounded-br-none shadow-primary/10' 
                           : 'bg-slate-800 border border-slate-700 text-slate-200 rounded-bl-none'
                       }`}>
                         {m.text}
                       </div>
                     </motion.div>
                   ))}
                   {loading && (
                     <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                        <div className="bg-slate-800 border border-slate-700 px-5 py-3.5 rounded-3xl rounded-bl-none text-slate-400 flex items-center gap-2">
                           <Loader2 className="w-4 h-4 animate-spin" />
                           <span className="text-[10px] font-black uppercase tracking-widest">AI Thinking...</span>
                        </div>
                     </motion.div>
                   )}
                 </>
               )}
               <div ref={chatEndRef} />
            </div>

            {/* Input Footer */}
            <form onSubmit={handleSend} className={`p-5 border-t border-slate-700/50 bg-slate-900 flex gap-3 ${!isAuthenticated ? 'grayscale opacity-30 pointer-events-none' : ''}`}>
               <input
                 type="text"
                 value={input}
                 onChange={(e) => setInput(e.target.value)}
                 disabled={loading || !isAuthenticated}
                 placeholder={isAuthenticated ? "Ask about your score..." : "Login to chat..."}
                 className="flex-1 bg-slate-800 border border-slate-700 rounded-2xl px-5 py-3 text-xs text-white placeholder:text-slate-600 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
               />
               <button 
                 type="submit" 
                 disabled={loading || !input.trim() || !isAuthenticated}
                 className="p-3.5 bg-primary text-white rounded-2xl hover:scale-105 active:scale-95 disabled:opacity-50 disabled:grayscale transition-all shadow-lg shadow-primary/20"
               >
                  <Send className="w-4 h-4" />
               </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        id="chatbot-toggle-button"
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-16 h-16 rounded-full flex items-center justify-center text-white shadow-2xl transition-all duration-300 ${
          isOpen ? 'bg-rose-500 rotate-90 shadow-rose-500/20' : 'bg-primary shadow-primary/40'
        }`}
      >
        {isOpen ? <X className="w-7 h-7" /> : <MessageSquare className="w-7 h-7" />}
      </motion.button>
    </div>
  );
};

export default Chatbot;
