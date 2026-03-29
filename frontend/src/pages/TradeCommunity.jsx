import React, { useState, useEffect, useRef } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import API from "../services/api";
import { ASSET_URL } from "../utils/constants";
import { Send, Users, Globe, Lock, MessageSquare, ShieldCheck, User } from "lucide-react";

function TradeCommunity() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);
  
  const userRole = localStorage.getItem("role") || "importer";
  const verificationStatus = localStorage.getItem("verificationStatus") || "not_submitted";
  const isVerified = verificationStatus === "verified";

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isVerified) {
      fetchMessages();
      const interval = setInterval(fetchMessages, 5000); // Polling for live updates
      return () => clearInterval(interval);
    }
  }, [isVerified]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const res = await API.get("/community/messages");
      setMessages(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch community messages:", err);
      setError("Failed to load messages. Please ensure you are verified.");
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    setSending(true);
    try {
      const res = await API.post("/community/messages", { content: input });
      setMessages([...messages, res.data]);
      setInput("");
    } catch (err) {
      alert("Failed to send message. Verified users only.");
    } finally {
      setSending(false);
    }
  };

  if (!isVerified) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[70vh] text-center p-6 bg-white rounded-3xl shadow-sm border border-slate-100">
          <div className="w-20 h-20 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center mb-6">
            <Lock size={40} />
          </div>
          <h2 className="text-2xl font-black text-slate-800 mb-3">Verification Required</h2>
          <p className="text-slate-500 max-w-md mb-8">
            The Trade Community is an exclusive space for verified importers and exporters to network and collaborate.
          </p>
          <button 
            onClick={() => window.location.href = '/profile/verify'}
            className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-600/20"
          >
            Verify My Account
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-800 flex items-center gap-3">
            <Globe size={36} className="text-indigo-600" />
            Trade Community
          </h1>
          <p className="text-slate-500 font-medium mt-2 italic flex items-center gap-2">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
            Exclusive global networking hub for verified trade partners.
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 rounded-full text-xs font-bold shadow-sm border border-green-100">
          <ShieldCheck size={14} /> Network Active
        </div>
      </div>

      <div className="flex flex-col h-[calc(100vh-280px)]">
        {/* Chat Area Container */}
        <div className="flex-1 bg-white rounded-t-3xl border border-slate-100 border-b-0 shadow-sm flex flex-col overflow-hidden">

        {/* Chat Area */}
        <div className="flex-1 bg-slate-50 border-x border-slate-100 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
              <MessageSquare size={48} className="mb-4 opacity-20" />
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            messages.map((msg, index) => (
              <div key={msg._id || index} className="flex gap-4 group">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 shadow-sm flex items-center justify-center overflow-hidden shrink-0 mt-1">
                  {msg.sender?.profilePhoto ? (
                    <img src={`${ASSET_URL}${msg.sender.profilePhoto}`} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <User size={18} className="text-slate-300" />
                  )}
                </div>
                <div className="flex flex-col gap-1 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-sm text-slate-800">{msg.sender?.companyName}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-black uppercase tracking-tighter ${
                      msg.sender?.role?.toLowerCase() === 'exporter' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
                    }`}>
                      {msg.sender?.role}
                    </span>
                    <span className="text-[10px] text-slate-400">{msg.sender?.country}</span>
                    <span className="text-[10px] text-slate-300 ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm max-w-[80%]">
                  <p className="text-slate-600 text-sm whitespace-pre-wrap">{msg.content}</p>
                </div>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="bg-white p-6 rounded-b-3xl border border-slate-100 border-t-0 shadow-sm">
          <form onSubmit={handleSendMessage} className="flex gap-4">
            <input
              type="text"
              placeholder="Share updates, ask for partners, or discuss trade trends..."
              className="flex-1 bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:bg-white transition-all"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={sending}
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="bg-blue-600 text-white p-4 rounded-2xl hover:bg-blue-700 transition shadow-lg shadow-blue-600/20 disabled:opacity-50"
            >
              <Send size={24} />
            </button>
          </form>
        </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default TradeCommunity;
