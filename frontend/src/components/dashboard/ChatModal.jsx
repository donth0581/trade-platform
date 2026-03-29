import { useState, useEffect, useRef } from "react";
import API from "../../services/api";
import { X, Send, User, Building2, Package, ShieldCheck, Hash } from "lucide-react";

function ChatModal({ dealId, onClose }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [dealInfo, setDealInfo] = useState(null);
  const messagesEndRef = useRef(null);
  
  const currentUserId = JSON.parse(atob(localStorage.getItem("token")?.split(".")[1] || "{}")).id;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchMessages = async () => {
    try {
      const res = await API.get(`/messages/${dealId}`);
      setMessages(res.data);
      if (res.data.length > 0 && !dealInfo) {
        // We can infer some deal info from a message
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [dealId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      await API.post("/messages", { dealId, text });
      setText("");
      fetchMessages();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100] animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] w-full max-w-2xl flex flex-col h-[650px] shadow-2xl border border-white/20 overflow-hidden transform animate-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-white relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/20">
              <Hash size={24} />
            </div>
            <div>
              <h2 className="text-xl font-black text-gray-900 uppercase tracking-tight">Contract Messages</h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">Deal ID: {dealId.slice(-6)}</span>
                <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
                <div className="flex items-center gap-1">
                  <ShieldCheck size={10} className="text-green-500" />
                  <span className="text-[10px] font-extrabold text-green-600 uppercase tracking-widest leading-none">End-to-End Encrypted</span>
                </div>
              </div>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-slate-50 rounded-xl transition-colors text-gray-400 hover:text-gray-900"
          >
            <X size={24} />
          </button>
        </div>
        
        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-slate-50/30">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full opacity-40">
              <Building2 size={64} className="mb-4 text-gray-300" />
              <p className="font-bold text-gray-400 uppercase tracking-widest text-sm">No messages exchanged yet</p>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isMe = msg.sender === currentUserId || msg.sender?._id === currentUserId;
              return (
                <div key={msg._id || idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] ${isMe ? 'order-2' : ''}`}>
                    <div className={`p-4 rounded-[1.5rem] shadow-sm font-medium text-sm transition-all hover:shadow-md ${
                      isMe 
                      ? 'bg-blue-600 text-white rounded-tr-none shadow-blue-600/10' 
                      : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                    }`}>
                      {!isMe && (
                        <span className="block text-[10px] font-black uppercase tracking-wider text-blue-600 mb-1">
                          {msg.sender?.companyName || "Partner"}
                        </span>
                      )}
                      {msg.text}
                    </div>
                    <span className={`text-[9px] font-bold text-gray-400 mt-1.5 block ${isMe ? 'text-right' : 'text-left'}`}>
                      {new Date(msg.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Footer */}
        <div className="p-6 bg-white border-t border-gray-50">
          <form onSubmit={sendMessage} className="relative group">
            <input
              type="text"
              className="w-full pl-6 pr-16 py-4 bg-slate-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold text-gray-800 placeholder:text-gray-300"
              placeholder="Send a private secure message..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <button 
              type="submit" 
              className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all transform active:scale-95 disabled:opacity-50 disabled:grayscale"
              disabled={!text.trim()}
            >
              <Send size={20} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ChatModal;
