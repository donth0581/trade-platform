import React, { useState, useRef, useEffect } from "react";
import { Bot, X, Send, Sparkles } from "lucide-react";
import API from "../../services/api";

function AITradeAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, role: "system", text: "Hello! I am your AI Trade Assistant. Ask me about import/export documents, compliance rules, or logistics." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userQuery = input.trim();
    setInput("");
    setMessages(prev => [...prev, { id: Date.now(), role: "user", text: userQuery }]);
    setLoading(true);

    try {
      const res = await API.post("/ai/trade-assistant", { query: userQuery });
      setMessages(prev => [...prev, { id: Date.now() + 1, role: "system", text: res.data.reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { id: Date.now() + 1, role: "system", text: "Sorry, I am facing some connection issues. Please try again later." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setOpen(true)}
        className={`${open ? "hidden" : "flex"} fixed bottom-6 right-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-full p-4 shadow-xl hover:shadow-2xl transition-all z-50 group items-center justify-center`}
      >
        <Sparkles size={24} className="absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-20 animate-ping" />
        <Bot size={28} className="relative group-hover:scale-110 transition-transform" />
      </button>

      {/* Chat Window */}
      {open && (
        <div className="fixed bottom-6 right-6 w-[350px] sm:w-[400px] h-[550px] max-h-[80vh] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col z-50 overflow-hidden transform transition-all duration-300 ease-out">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-2 text-white">
              <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm">
                <Bot size={20} />
              </div>
              <div>
                <h3 className="font-bold leading-tight text-white">AI Assistant</h3>
                <p className="text-blue-100 text-xs">Global Trade Expert</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="text-blue-100 hover:text-white transition p-1 rounded-md hover:bg-white/10">
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
            {messages.map(msg => (
              <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                  msg.role === "user" 
                    ? "bg-blue-600 text-white rounded-br-sm" 
                    : "bg-white text-gray-700 border border-gray-100 rounded-bl-sm"
                }`}>
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 text-sm flex gap-1.5 w-16 h-10 items-center shadow-sm">
                  <div className="w-2 h-2 rounded-full bg-blue-300 animate-bounce cursor-wait" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 rounded-full bg-blue-400 animate-bounce cursor-wait" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce cursor-wait" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <form onSubmit={handleSend} className="p-3 bg-white border-t border-gray-100 shrink-0">
            <div className="flex items-center relative rounded-full overflow-hidden bg-gray-50 border border-gray-200 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
              <input
                type="text"
                placeholder="Ask about documents, rules..."
                className="w-full bg-transparent py-3 pl-4 pr-12 outline-none text-sm text-gray-700 placeholder-gray-400"
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="absolute right-2 p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 transition"
              >
                <Send size={16} className="ml-0.5" />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

export default AITradeAssistant;
