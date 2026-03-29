import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  LogOut, 
  LayoutDashboard, 
  PlusCircle, 
  FileStack, 
  ClipboardList, 
  ShieldCheck, 
  PackageSearch,
  Users,
  MessageSquare,
  BarChart3,
  Search,
  FolderTree,
  Lock as LockIcon,
  Newspaper
} from "lucide-react";

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const role = localStorage.getItem("role");
  const verificationStatus = localStorage.getItem("verificationStatus") || "not_submitted";
  const isVerified = verificationStatus === "verified";

  const importerMenu = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard, lockable: false },
    { name: "Post Requirement", path: "/importer/post-requirement", icon: PlusCircle, lockable: true },
    { name: "Posted Requirements", path: "/importer/requirements", icon: FileStack, lockable: true },
    { name: "Review Quotes", path: "/importer/quotes", icon: ClipboardList, lockable: true },
    { name: "Suppliers", path: "/importer/suppliers", icon: Users, lockable: true },
    { name: "Messages", path: "/importer/messages", icon: MessageSquare, lockable: true },
    { name: "Sample Requests", path: "/importer/sample-requests", icon: PackageSearch, lockable: true },
    { name: "Ongoing Deal", path: "/importer/deals", icon: ShieldCheck, lockable: true },
    { name: "Trade Community", path: "/community", icon: Users, lockable: true },
    { name: "Trade News", path: "/importer/trade-news", icon: Newspaper, lockable: true },
    { name: "Trade Heat Map", path: "/importer/heatmap", icon: BarChart3, lockable: true }
  ];

  const exporterMenu = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard, lockable: false },
    { name: "RFQ Marketplace", path: "/exporter/requirements", icon: Search, lockable: true },
    { name: "Buyers", path: "/exporter/directory", icon: FolderTree, lockable: true },
    { name: "Messages", path: "/exporter/messages", icon: MessageSquare, lockable: true },
    { name: "Submit Quotes", path: "/exporter/quotes", icon: ClipboardList, lockable: true },
    { name: "Sample Requests", path: "/exporter/sample-requests", icon: PackageSearch, lockable: true },
    { name: "Ongoing Deal", path: "/exporter/deals", icon: ShieldCheck, lockable: true },
    { name: "Trade Community", path: "/community", icon: Users, lockable: true },
    { name: "Trade News", path: "/exporter/trade-news", icon: Newspaper, lockable: true },
    { name: "Trade Heat Map", path: "/exporter/heatmap", icon: BarChart3, lockable: true }
  ];

  const adminMenu = [
    { name: "Dashboard", path: "/dashboard?tab=overview", icon: LayoutDashboard, lockable: false },
    { name: "Verification Requests", path: "/dashboard?tab=verification", icon: ShieldCheck, lockable: false },
    { name: "Manage RFQs", path: "/dashboard?tab=rfqs", icon: FileStack, lockable: false },
    { name: "All Deals", path: "/dashboard?tab=deals", icon: ShieldCheck, lockable: false },
    { name: "Manage Users", path: "/dashboard?tab=users", icon: Users, lockable: false }
  ];

  const menu = (role && role.toLowerCase() === "admin") 
    ? adminMenu 
    : (role && role.toLowerCase() === "exporter") ? exporterMenu : importerMenu;

  const handleLinkClick = (e, item) => {
    if (item.lockable && !isVerified) {
      e.preventDefault();
      alert("Verification Required: Please verify your account to access this feature.");
      navigate("/profile/verify");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/");
  };

  return (
    <div className="w-64 bg-[#0a1128] text-white h-screen sticky top-0 flex flex-col shrink-0 border-r border-gray-800">
      <div className="p-6 flex justify-center border-b border-slate-800/20">
        <Link to="/dashboard" className="transition-all hover:opacity-80">
          <img 
            src="/logo3ff.png" 
            alt="Trade Global Logo" 
            className="w-32 h-auto object-contain" 
          />
        </Link>
      </div>

      <nav className="flex-1 overflow-hidden px-4 space-y-1 pb-4">
        {menu.map((item, index) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={index}
              to={item.lockable && !isVerified ? "#" : item.path}
              onClick={(e) => handleLinkClick(e, item)}
              className={`flex items-center justify-between py-2.5 px-4 rounded-xl transition-all duration-200 group ${
                isActive 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
              } ${item.lockable && !isVerified ? 'opacity-50 grayscale-[0.5]' : ''}`}
            >
              <div className="flex items-center gap-3">
                <Icon size={18} className={isActive ? 'text-white' : 'group-hover:text-blue-400 transition-colors'} />
                <span className="font-semibold text-xs">{item.name}</span>
              </div>
              {item.lockable && !isVerified && (
                <LockIcon size={14} className="text-slate-500" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-6 border-t border-slate-800/50">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all duration-300 font-bold border border-red-500/10"
        >
          <LogOut size={18} />
          <span className="text-xs">Logout</span>
        </button>
      </div>
    </div>
  );
}

export default Sidebar;