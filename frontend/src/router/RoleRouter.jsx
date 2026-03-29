import ImporterDashboard from "../pages/importer/Dashboard.jsx";
import ExporterDashboard from "../pages/exporter/Dashboard.jsx";
import AdminDashboard from "../pages/admin/Dashboard.jsx";

function RoleRouter() {

  const role = localStorage.getItem("role")?.toLowerCase();
  const verificationStatus = localStorage.getItem("verificationStatus");

  if (role === "admin") {
    return <AdminDashboard />;
  }

  if (role === "exporter") {
    return <ExporterDashboard />;
  }

  return <ImporterDashboard />;
}

export default RoleRouter;