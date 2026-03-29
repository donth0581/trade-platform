import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import API from "../../services/api";
import { 
  Users, 
  FileText, 
  Activity, 
  ShieldAlert, 
  Building2, 
  CheckCircle, 
  XCircle, 
  Trash2 
} from "lucide-react";

function AdminDashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "overview";
  
  const [stats, setStats] = useState({ users: 0, rfqs: 0, deals: 0, pending: 0 });
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const setActiveTab = (tab) => {
    setSearchParams({ tab });
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === "overview") {
        const [usersRes, statsRes] = await Promise.all([
          API.get("/auth/users"),
          API.get("/dashboard/stats")
        ]);
        setData(usersRes.data);
        const pendingCount = usersRes.data.filter(u => u.verificationStatus === "pending").length;
        setStats({
          users: usersRes.data.length,
          rfqs: statsRes.data.activeRFQs,
          deals: statsRes.data.ongoingDeals || 0,
          pending: pendingCount
        });
      } else if (activeTab === "users") {
        const res = await API.get("/auth/users");
        setData(res.data);
      } else if (activeTab === "rfqs") {
        const res = await API.get("/requirements/admin/all");
        setData(res.data);
        setStats(prev => ({ ...prev, rfqs: res.data.length }));
      } else if (activeTab === "deals") {
        const res = await API.get("/deals");
        setData(res.data);
        setStats(prev => ({ ...prev, deals: res.data.length }));
      } else if (activeTab === "verification") {
        const res = await API.get("/verification/pending");
        setData(res.data);
      }
    } catch (err) {
      console.error("Error fetching admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (userId, status) => {
    try {
      await API.patch(`/verification/verify/${userId}`, { status });
      alert(`User ${status} successfully`);
      fetchData();
    } catch (err) {
      alert("Verification update failed");
    }
  };

  const handleDeleteRFQ = async (id) => {
    if (!window.confirm("Are you sure you want to delete this RFQ?")) return;
    try {
      await API.delete(`/requirements/${id}`);
      alert("RFQ deleted");
      fetchData();
    } catch (err) {
      alert("Failed to delete RFQ");
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;
    try {
      await API.delete(`/auth/users/${id}`);
      alert("User deleted successfully");
      fetchData();
    } catch (err) {
      alert("Failed to delete user");
    }
  };

  const renderOverview = () => (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <StatBox title="Total Users" value={stats.users} icon={Users} color="blue" />
      <StatBox title="Active RFQs" value={stats.rfqs} icon={FileText} color="indigo" />
      <StatBox title="Ongoing Deals" value={stats.deals} icon={Activity} color="green" />
      <StatBox title="Pending Verifications" value={stats.pending} icon={ShieldAlert} color="amber" />
    </div>
  );

  const renderUsers = () => (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <table className="w-full text-left">
        <thead className="bg-slate-50 border-b border-slate-100">
          <tr>
            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Company</th>
            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Email</th>
            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Role</th>
            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Status</th>
            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.map(user => (
            <tr key={user._id} className="hover:bg-slate-50 transition-colors">
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                    <Building2 size={16} />
                  </div>
                  <span className="font-bold text-slate-700">{user.companyName}</span>
                </div>
              </td>
              <td className="px-6 py-4 text-slate-600 text-sm">{user.email}</td>
              <td className="px-6 py-4 uppercase text-[10px] font-black tracking-widest text-slate-400">{user.role}</td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                  user.verificationStatus === 'verified' ? 'bg-green-50 text-green-600' : 
                  user.verificationStatus === 'pending' ? 'bg-amber-50 text-amber-600' : 
                  'bg-slate-50 text-slate-400'
                }`}>
                  {user.verificationStatus === 'pending' ? 'Under Verification' : user.verificationStatus}
                </span>
              </td>
              <td className="px-6 py-4">
                <button onClick={() => handleDeleteUser(user._id)} className="text-red-400 hover:text-red-600 p-2">
                  <Trash2 size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderVerification = () => (
    <div className="grid grid-cols-1 gap-4">
      {data.length === 0 ? <p className="text-slate-500 text-center py-10">No pending verifications</p> : 
        data.map(user => (
          <div key={user._id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg text-slate-800">{user.companyName}</h3>
              <p className="text-sm text-slate-500 mb-2">{user.email} • {user.country}</p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs mt-3">
                {Object.entries(user.verificationDocuments || {}).map(([key, value]) => (
                  <div key={key} className="flex flex-col">
                    <span className="text-slate-400 font-bold uppercase text-[9px] mb-1">{key.replace(/([A-Z])/g, ' $1')}</span>
                    <span className="bg-slate-50 border border-slate-100 text-slate-700 px-3 py-1.5 rounded-lg font-mono truncate">
                      {value || 'N/A'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => handleVerify(user._id, "verified")} className="bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-green-700">
                <CheckCircle size={16} /> Approve
              </button>
              <button onClick={() => handleVerify(user._id, "rejected")} className="bg-red-50 text-red-600 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-red-100">
                <XCircle size={16} /> Reject
              </button>
            </div>
          </div>
        ))
      }
    </div>
  );

  const renderRFQs = () => {
    const activeRFQs = data.filter(rfq => rfq.status !== "deleted");
    const historyRFQs = data.filter(rfq => rfq.status === "deleted");

    return (
      <div className="space-y-8">
        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><div className="w-1.5 h-6 bg-indigo-500 rounded-full"></div>Active RFQs</h3>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Product</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Importer</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Quantity</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Date</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeRFQs.length === 0 ? (
                  <tr><td colSpan="6" className="text-center py-6 text-slate-400 text-sm">No active RFQs</td></tr>
                ) : activeRFQs.map(rfq => (
                  <tr key={rfq._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-700">{rfq.product}</td>
                    <td className="px-6 py-4 text-slate-600 text-sm font-medium">{rfq.createdBy?.companyName || 'Unknown'}</td>
                    <td className="px-6 py-4 text-slate-600 text-sm">{rfq.quantity}</td>
                    <td className="px-6 py-4 text-slate-600 text-sm"><span className="bg-indigo-50 text-indigo-600 px-2 py-1 rounded text-xs font-bold">Active</span></td>
                    <td className="px-6 py-4 text-slate-400 text-xs">{new Date(rfq.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <button onClick={() => handleDeleteRFQ(rfq._id)} className="text-red-400 hover:text-red-600 p-2">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><div className="w-1.5 h-6 bg-slate-400 rounded-full"></div>RFQ History (Deleted)</h3>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100 opacity-75">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Product</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Importer</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Quantity</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Date</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 opacity-75">
                {historyRFQs.length === 0 ? (
                  <tr><td colSpan="6" className="text-center py-6 text-slate-400 text-sm">No historical RFQs</td></tr>
                ) : historyRFQs.map(rfq => (
                  <tr key={rfq._id} className="hover:bg-slate-50 transition-colors bg-slate-50/50">
                    <td className="px-6 py-4 font-bold text-slate-500">{rfq.product}</td>
                    <td className="px-6 py-4 text-slate-500 text-sm font-medium">{rfq.createdBy?.companyName || 'Unknown'}</td>
                    <td className="px-6 py-4 text-slate-500 text-sm">{rfq.quantity}</td>
                    <td className="px-6 py-4 text-slate-600 text-sm"><span className="bg-red-50 text-red-600 px-2 py-1 rounded text-xs font-bold">Deleted</span></td>
                    <td className="px-6 py-4 text-slate-400 text-xs">{new Date(rfq.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <button onClick={() => handleDeleteRFQ(rfq._id)} className="text-red-300 hover:text-red-500 p-2">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderDeals = () => {
    const ongoingDeals = data.filter(d => !["deal_closed", "dispute_raised", "sample_rejected"].includes(d.status));
    const historyDeals = data.filter(d => ["deal_closed", "dispute_raised", "sample_rejected"].includes(d.status));

    return (
      <div className="space-y-8">
        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><div className="w-1.5 h-6 bg-green-500 rounded-full"></div>Ongoing Deals</h3>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">RFQ</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Importer</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Exporter</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Last Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ongoingDeals.length === 0 ? (
                  <tr><td colSpan="5" className="text-center py-6 text-slate-400 text-sm">No ongoing deals</td></tr>
                ) : ongoingDeals.map(deal => (
                  <tr key={deal._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-700">{deal.requirementId?.product || 'N/A'}</td>
                    <td className="px-6 py-4 text-slate-600 text-sm">{deal.requirementId?.createdBy?.companyName || 'Unknown'}</td>
                    <td className="px-6 py-4 text-slate-600 text-sm">{deal.quoteId?.supplierId?.companyName || 'Unknown'}</td>
                    <td className="px-6 py-4 uppercase text-[10px] font-black tracking-widest text-blue-600">
                      <span className="bg-blue-50 px-2 py-1 rounded">{(deal.status || "Unknown").replace(/_/g, " ")}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-400 text-xs">{new Date(deal.updatedAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2"><div className="w-1.5 h-6 bg-slate-400 rounded-full"></div>Deal History / Closed</h3>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100 opacity-75">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">RFQ</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Importer</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Exporter</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Last Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 opacity-75">
                {historyDeals.length === 0 ? (
                  <tr><td colSpan="5" className="text-center py-6 text-slate-400 text-sm">No historical deals</td></tr>
                ) : historyDeals.map(deal => (
                  <tr key={deal._id} className="hover:bg-slate-50 transition-colors bg-slate-50/50">
                    <td className="px-6 py-4 font-bold text-slate-600">{deal.requirementId?.product || 'N/A'}</td>
                    <td className="px-6 py-4 text-slate-500 text-sm">{deal.requirementId?.createdBy?.companyName || 'Unknown'}</td>
                    <td className="px-6 py-4 text-slate-500 text-sm">{deal.quoteId?.supplierId?.companyName || 'Unknown'}</td>
                    <td className="px-6 py-4 uppercase text-[10px] font-black tracking-widest">
                      <span className={`px-2 py-1 rounded ${deal.status === 'deal_closed' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                        {(deal.status || "Unknown").replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-400 text-xs">{new Date(deal.updatedAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  return (
    <DashboardLayout>
      <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-800 flex items-center gap-3">
            <ShieldAlert size={36} className="text-indigo-600" />
            System Administration
          </h1>
          <p className="text-slate-500 font-medium mt-2 italic flex items-center gap-2">
            <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
            Manage platform users, verifications, and trade activities in real-time.
          </p>
        </div>
      </div>

      <div className="flex gap-4 mb-8">
        {["overview", "verification", "rfqs", "deals", "users"].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold capitalize transition-all ${
              activeTab === tab 
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
              : 'bg-white text-slate-500 border border-slate-100 hover:border-blue-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Activity className="animate-spin text-blue-600" />
        </div>
      ) : (
        <div className="space-y-6">
          {activeTab === "overview" && renderOverview()}
          {activeTab === "users" && renderUsers()}
          {activeTab === "verification" && renderVerification()}
          {activeTab === "rfqs" && renderRFQs()}
          {activeTab === "deals" && renderDeals()}
        </div>
      )}
    </DashboardLayout>
  );
}

function StatBox({ title, value, icon: Icon, color }) {
  const colors = {
    blue: "bg-blue-600",
    indigo: "bg-indigo-600",
    green: "bg-emerald-600",
    amber: "bg-amber-500"
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
      <div className={`w-12 h-12 ${colors[color]} rounded-xl flex items-center justify-center text-white mb-4 shadow-lg shadow-${color}-600/20`}>
        <Icon size={24} />
      </div>
      <p className="text-slate-500 text-sm font-medium">{title}</p>
      <p className="text-3xl font-black text-slate-800 mt-1">{value}</p>
    </div>
  );
}

export default AdminDashboard;