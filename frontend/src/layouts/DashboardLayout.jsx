import Sidebar from "../components/dashboard/Sidebar";
import Navbar from "../components/dashboard/Navbar";
import AITradeAssistant from "../components/ai/AITradeAssistant";

function DashboardLayout({ children }) {

  return (

    <div className="flex bg-gray-100 min-h-screen relative">

      <Sidebar />

      <div className="flex-1 flex flex-col">

        <Navbar />

        <main className="p-6">

          {children}

        </main>

      </div>

      <AITradeAssistant />

    </div>

  );

}

export default DashboardLayout;