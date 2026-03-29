import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "../pages/Login";
import Register from "../pages/Register";
import ForgotPassword from "../pages/ForgotPassword";

import RoleRouter from "./RoleRouter";
import ProtectedRoute from "../components/ProtectedRoute";

import PostRequirement from "../pages/importer/PostRequirement";
import ImporterDeals from "../pages/importer/Deals";
import ImporterQuotes from "../pages/importer/Quotes";
import ImporterRequirements from "../pages/importer/PostedRequirements";
import ImporterSampleRequests from "../pages/importer/SampleRequests";

import RFQMarketplace from "../pages/exporter/RFQMarketplace";
import ExporterSampleRequests from "../pages/exporter/SampleRequests";
import ExporterDeals from "../pages/exporter/Deals";
import ExporterQuotes from "../pages/exporter/Quotes";

import Directory from "../pages/Directory";
import Messages from "../pages/Messages";
import Verification from "../pages/Verification";
import TradeCommunity from "../pages/TradeCommunity";
import HeatMap from "../pages/exporter/HeatMap";
import TradeNews from "../pages/TradeNews";
import Profile from "../pages/Profile";

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Authentication */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/profile/verify" element={<ProtectedRoute><Verification /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

        {/* Dashboard (Role Based) */}
        <Route path="/dashboard" element={<ProtectedRoute><RoleRouter /></ProtectedRoute>} />

        {/* Shared Pages */}
        <Route path="/community" element={<ProtectedRoute><TradeCommunity /></ProtectedRoute>} />

        {/* Importer Pages */}
        <Route path="/importer/messages" element={<ProtectedRoute allowedRoles={["importer"]}><Messages /></ProtectedRoute>} />
        <Route path="/importer/post-requirement" element={<ProtectedRoute allowedRoles={["importer"]}><PostRequirement /></ProtectedRoute>} />
        <Route path="/importer/requirements" element={<ProtectedRoute allowedRoles={["importer"]}><ImporterRequirements /></ProtectedRoute>} />
        <Route path="/importer/quotes" element={<ProtectedRoute allowedRoles={["importer"]}><ImporterQuotes /></ProtectedRoute>} />
        <Route path="/importer/deals" element={<ProtectedRoute allowedRoles={["importer"]}><ImporterDeals /></ProtectedRoute>} />
        <Route path="/importer/sample-requests" element={<ProtectedRoute allowedRoles={["importer"]}><ImporterSampleRequests /></ProtectedRoute>} />
        <Route path="/importer/suppliers" element={<ProtectedRoute allowedRoles={["importer"]}><Directory /></ProtectedRoute>} />
        <Route path="/importer/heatmap" element={<ProtectedRoute allowedRoles={["importer"]}><HeatMap /></ProtectedRoute>} />
        <Route path="/importer/trade-news" element={<ProtectedRoute allowedRoles={["importer"]}><TradeNews /></ProtectedRoute>} />

        {/* Exporter Pages */}
        <Route path="/exporter/messages" element={<ProtectedRoute allowedRoles={["exporter"]}><Messages /></ProtectedRoute>} />
        <Route path="/exporter/requirements" element={<ProtectedRoute allowedRoles={["exporter"]}><RFQMarketplace /></ProtectedRoute>} />
        <Route path="/exporter/quotes" element={<ProtectedRoute allowedRoles={["exporter"]}><ExporterQuotes /></ProtectedRoute>} />
        <Route path="/exporter/sample-requests" element={<ProtectedRoute allowedRoles={["exporter"]}><ExporterSampleRequests /></ProtectedRoute>} />
        <Route path="/exporter/deals" element={<ProtectedRoute allowedRoles={["exporter"]}><ExporterDeals /></ProtectedRoute>} />
        <Route path="/exporter/directory" element={<ProtectedRoute allowedRoles={["exporter"]}><Directory /></ProtectedRoute>} />
        <Route path="/exporter/heatmap" element={<ProtectedRoute allowedRoles={["exporter"]}><HeatMap /></ProtectedRoute>} />
        <Route path="/exporter/trade-news" element={<ProtectedRoute allowedRoles={["exporter"]}><TradeNews /></ProtectedRoute>} />

      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;