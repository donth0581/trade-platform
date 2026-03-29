import { useEffect, useState, useRef } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import API from "../services/api";
import { ASSET_URL } from "../utils/constants";
import { MessageSquare, Send, User, Building2, Package, Search, ChevronRight, Hash } from "lucide-react";

function Messages() {
  const [conversations, setConversations] = useState([]);
  const [activeDeal, setActiveDeal] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef(null);
  
  const currentUserId = JSON.parse(atob(localStorage.getItem("token")?.split(".")[1] || "{}")).id;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchConversations = async () => {
    try {
      const res = await API.get("/messages/conversations");
      setConversations(res.data);
      if (res.data.length > 0 && !activeDeal) {
        // Option to select first one automatically or leave empty
      }
    } catch (error) {
      console.log("Error fetching conversations:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (dealId) => {
    try {
      const res = await API.get(`/messages/${dealId}`);
      setMessages(res.data);
    } catch (error) {
      console.log("Error fetching messages:", error);
    }
  };

  useEffect(() => {
    fetchConversations();
    const interval = setInterval(fetchConversations, 10000); // Refresh conversation list every 10s
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (activeDeal) {
      fetchMessages(activeDeal._id);
      const interval = setInterval(() => fetchMessages(activeDeal._id), 3000);
      return () => clearInterval(interval);
    }
  }, [activeDeal]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeDeal) return;

    try {
      await API.post("/messages", {
        dealId: activeDeal._id,
        text: newMessage
      });
      setNewMessage("");
      fetchMessages(activeDeal._id);
    } catch (error) {
      console.log("Error sending message:", error);
    }
  };

  const filteredConversations = conversations.filter(conv => 
    conv.requirementId?.product?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="flex flex-col h-[calc(100vh-140px)]">
      <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-800 flex items-center gap-3">
            <MessageSquare size={36} className="text-indigo-600" />
            Messages Hub
          </h1>
          <p className="text-slate-500 font-medium mt-2 italic flex items-center gap-2">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
            Coordinate with your trade partners securely in real-time.
          </p>
        </div>
      </div>

        <div className="flex-1 flex bg-white rounded-[2rem] border border-gray-100 shadow-xl overflow-hidden mb-4">
          {/* Conversation List Sidebar */}
          <div className="w-80 md:w-96 border-r border-gray-100 flex flex-col bg-slate-50/30">
            <div className="p-6 border-b border-gray-100 bg-white">
              <div className="relative group">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                <input 
                  type="text" 
                  placeholder="Search deals..."
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-gray-100 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold text-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {loading ? (
                [1,2,3].map(i => (
                  <div key={i} className="h-20 bg-gray-100 rounded-2xl animate-pulse"></div>
                ))
              ) : filteredConversations.length === 0 ? (
                <div className="text-center py-10 px-6">
                  <MessageSquare className="mx-auto text-gray-300 mb-3" size={32} />
                  <p className="text-gray-400 text-sm font-medium">No active trade messages found.</p>
                </div>
              ) : (
                filteredConversations.map((conv) => (
                  <button
                    key={conv._id}
                    onClick={() => setActiveDeal(conv)}
                    className={`w-full text-left p-4 rounded-2xl transition-all duration-300 flex items-center gap-4 group ${
                      activeDeal?._id === conv._id 
                      ? 'bg-blue-600 shadow-lg shadow-blue-600/20 text-white' 
                      : 'bg-white border border-gray-50 hover:border-blue-100 hover:shadow-sm text-gray-700'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 overflow-hidden ${
                      activeDeal?._id === conv._id ? 'bg-blue-500/30' : 'bg-blue-50 text-blue-600'
                    }`}>
                      {(() => {
                        const isImporter = conv.requirementId?.createdBy?._id === currentUserId || conv.requirementId?.createdBy === currentUserId;
                        const partner = isImporter ? conv.quoteId?.supplierId : conv.requirementId?.createdBy;
                        return partner?.profilePhoto ? (
                          <img src={`http://localhost:5000${partner.profilePhoto}`} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <Building2 size={24} />
                        );
                      })()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-0.5">
                        <h4 className="font-black text-sm truncate uppercase tracking-tight">{conv.requirementId?.product}</h4>
                        <span className={`text-[9px] font-bold shrink-0 ${activeDeal?._id === conv._id ? 'text-blue-100' : 'text-gray-400'}`}>
                          {conv.lastMessage ? new Date(conv.lastMessage.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}
                        </span>
                      </div>
                      <p className={`text-xs truncate font-medium ${activeDeal?._id === conv._id ? 'text-blue-50' : 'text-gray-500'}`}>
                        {conv.lastMessage ? conv.lastMessage.text : 'Start a conversation'}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Chat Window */}
          <div className="flex-1 flex flex-col bg-white">
            {activeDeal ? (
              <>
                {/* Chat Header */}
                <div className="p-6 border-b border-gray-50 flex items-center justify-between shadow-sm relative z-10">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white border border-gray-100 rounded-2xl flex items-center justify-center shadow-lg overflow-hidden">
                      {(() => {
                        const isImporter = activeDeal.requirementId?.createdBy?._id === currentUserId || activeDeal.requirementId?.createdBy === currentUserId;
                        const partner = isImporter ? activeDeal.quoteId?.supplierId : activeDeal.requirementId?.createdBy;
                        return partner?.profilePhoto ? (
                          <img src={`http://localhost:5000${partner.profilePhoto}`} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <Building2 size={24} className="text-blue-600" />
                        );
                      })()}
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-gray-900 leading-tight uppercase tracking-tight">
                        {activeDeal.requirementId?.product}
                      </h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Deal #{activeDeal._id.slice(-6)}</span>
                        <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
                        <span className="text-[10px] font-extrabold text-blue-600 uppercase tracking-widest">Active Connection</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <div className="px-4 py-2 bg-slate-50 border border-gray-100 rounded-xl flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-xs font-black text-gray-700 uppercase tracking-widest">Secured</span>
                    </div>
                  </div>
                </div>

                {/* Messages List */}
                <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-slate-50/30">
                  {messages.map((msg, idx) => {
                    const isMe = msg.sender === currentUserId || msg.sender?._id === currentUserId;
                    return (
                      <div 
                        key={msg._id || idx} 
                        className={`flex gap-3 ${isMe ? 'justify-end' : 'justify-start'}`}
                      >
                        {!isMe && (
                          <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden shrink-0 mt-1">
                            {msg.sender?.profilePhoto ? (
                              <img src={`${ASSET_URL}${msg.sender.profilePhoto}`} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <User size={14} className="text-gray-400" />
                            )}
                          </div>
                        )}
                        <div className={`max-w-[70%] ${isMe ? 'order-2' : ''}`}>
                          <div className={`p-4 rounded-[1.5rem] shadow-sm font-medium text-sm ${
                            isMe 
                            ? 'bg-blue-600 text-white rounded-tr-none shadow-blue-600/10' 
                            : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                          }`}>
                            {!isMe && (
                              <span className="block text-[10px] font-black uppercase tracking-wider text-blue-600 mb-1">
                                {msg.sender?.companyName || "Supplier"}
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
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input */}
                <div className="p-6 bg-white border-t border-gray-50">
                  <form onSubmit={handleSendMessage} className="relative group">
                    <input 
                      type="text" 
                      placeholder="Type your message..."
                      className="w-full pl-6 pr-16 py-4 bg-slate-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold text-gray-800"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                    />
                    <button 
                      type="submit" 
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all transform active:scale-95"
                    >
                      <Send size={20} />
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-12 text-center bg-white">
                <div className="w-24 h-24 bg-blue-50 text-blue-600 rounded-[2rem] flex items-center justify-center mb-6 animate-bounce shadow-sm">
                  <MessageSquare size={48} />
                </div>
                <h3 className="text-2xl font-black text-gray-900 mb-2 uppercase tracking-tight">Select a Trade Partner</h3>
                <p className="text-gray-500 max-w-sm font-medium">Select a conversation from the left to start coordinating your shipment and contract details.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Messages;