"use client";

import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Bot, User, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/lib/LanguageContext";

interface ChatbotProps {
  destinationContext: google.maps.places.PlaceResult | null;
  userLocation: { lat: number; lng: number } | null;
  onDestinationSelect?: (place: google.maps.places.PlaceResult | null) => void;
}

interface ChatMessage {
  role: "user" | "model";
  parts: { text: string }[];
}

export default function Chatbot({ destinationContext, userLocation, onDestinationSelect }: ChatbotProps) {
  const { t, language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    const newMessage: ChatMessage = { role: "user", parts: [{ text }] };
    setMessages((prev) => [...prev, newMessage]);
    setInput("");
    setIsLoading(true);

    try {
      // Ensure we only send the plain message history expected by the API
      const apiHistory = messages.map(msg => ({
        role: msg.role,
        parts: msg.parts
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: apiHistory,
          userLocation: userLocation,
          destinationContext: destinationContext ? {
            name: destinationContext.name,
            types: destinationContext.types?.join(", ")
          } : null,
          language: language
        })
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || "Failed to fetch response");
      }

      let responseText = data.response;
      
      const actionRegex = /\[ACTION:\s*SET_DESTINATION,\s*LOCATION:\s*["']?([^"\]]+?)["']?\]/i;
      const match = responseText.match(actionRegex);
      
      if (match && onDestinationSelect) {
        const locationName = match[1].trim();
        responseText = responseText.replace(actionRegex, '').trim();
        // Trigger the map route to point to the new destination name
        onDestinationSelect({ name: locationName } as google.maps.places.PlaceResult);
      }

      setMessages((prev) => [
        ...prev,
        { role: "model", parts: [{ text: responseText }] }
      ]);
    } catch (error: any) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        { role: "model", parts: [{ text: t.chatErrorMsg }] }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickActions = t.chatQuickActions;

  return (
    <div className="flex flex-col items-end z-50 pointer-events-auto relative">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="absolute bottom-[4.5rem] right-0 w-[350px] sm:w-[380px] h-[500px] max-h-[70vh] bg-white/90 backdrop-blur-xl border border-white/50 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.2)] flex flex-col overflow-hidden mb-2 origin-bottom-right"
          >
            {/* Header */}
            <div className="bg-[#0953e6] px-4 py-3 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Sparkles size={18} />
                <h3 className="font-semibold text-sm">KnowWhere AI</h3>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/20 rounded-lg transition-colors"
                aria-label="Close Chat"
              >
                <X size={18} />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 custom-scrollbar">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center text-slate-500 opacity-80 gap-3">
                  <Bot size={40} className="text-[#0953e6]/50" />
                  <div>
                    <p className="text-sm font-medium text-slate-700">{t.chatWelcomeTitle}</p>
                    <p className="text-xs mt-1">
                      {destinationContext 
                        ? `${t.chatContextAsk1} "${destinationContext.name}" ${t.chatContextAsk2}` 
                        : t.chatFallbackAsk}
                    </p>
                  </div>
                  
                  {/* Quick Actions for empty state */}
                  {destinationContext && (
                    <div className="flex flex-wrap gap-2 justify-center mt-4">
                      {quickActions.map(action => (
                        <button
                          key={action}
                          onClick={() => handleSendMessage(`${action}ของ ${destinationContext.name}`)}
                          className="text-[#0953e6] bg-[#0953e6]/10 hover:bg-[#0953e6]/20 px-3 py-1.5 rounded-full text-xs transition-colors border border-[#0953e6]/20"
                        >
                          {action}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                messages.map((msg, idx) => (
                  <div key={idx} className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'self-end flex-row-reverse' : 'self-start'}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${msg.role === 'user' ? 'bg-slate-200 text-slate-600' : 'bg-gradient-to-br from-[#0953e6] to-[#0bc6e3] text-white'}`}>
                      {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                    </div>
                    <div className={`px-4 py-2.5 rounded-2xl text-sm shadow-sm whitespace-pre-line leading-relaxed ${
                      msg.role === 'user' 
                        ? 'bg-gradient-to-br from-[#0953e6] to-[#0bc6e3] text-white rounded-tr-sm' 
                        : 'bg-white text-slate-700 border border-slate-100 rounded-tl-sm'
                    }`}>
                      {msg.parts[0].text}
                    </div>
                  </div>
                ))
              )}
              
              {isLoading && (
                <div className="flex gap-3 max-w-[85%] self-start">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0953e6] to-[#0bc6e3] text-white flex items-center justify-center shrink-0 shadow-sm">
                    <Bot size={16} />
                  </div>
                  <div className="px-4 py-3 bg-white text-slate-700 border border-slate-100 rounded-2xl rounded-tl-sm flex gap-1 items-center shadow-sm">
                    <div className="w-1.5 h-1.5 bg-[#0953e6] rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    <div className="w-1.5 h-1.5 bg-[#0953e6] rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-1.5 h-1.5 bg-[#0953e6] rounded-full animate-bounce"></div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-3 bg-white border-t border-slate-100">
              <form 
                onSubmit={(e) => { e.preventDefault(); handleSendMessage(input); }}
                className="flex items-center gap-2 relative"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t.chatPlaceholder}
                  className="flex-1 bg-slate-100 outline-none text-sm py-2.5 pl-4 pr-10 rounded-xl text-slate-700 placeholder:text-slate-400 focus:ring-2 focus:ring-[#0953e6]/20 transition-all border border-transparent focus:border-[#0953e6]/30"
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="absolute right-1 w-8 h-8 flex items-center justify-center text-[#0953e6] disabled:text-slate-300 hover:bg-[#0953e6]/10 rounded-lg transition-colors"
                >
                  <Send size={16} />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Action Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-[42px] h-[42px] rounded-xl bg-gradient-to-br from-[#0953e6] to-[#0bc6e3] shadow-[0_4px_16px_rgba(9,83,230,0.4)] flex items-center justify-center text-white border border-white/20 transition-all relative overflow-hidden group"
        aria-label="Toggle KnowWhere AI Chat"
      >
        <MessageCircle size={22} className={`transition-transform duration-300 ${isOpen ? 'scale-0' : 'scale-100'}`} />
        <X size={22} className={`absolute transition-transform duration-300 ${isOpen ? 'scale-100' : 'scale-0'}`} />
      </motion.button>
    </div>
  );
}
