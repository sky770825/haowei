import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Public Pages
import Index from "./pages/Index";
import Quote from "./pages/Quote";
import Booking from "./pages/Booking";
import Portal from "./pages/Portal";
import LaborReport from "./pages/LaborReport";
import LaborReportByVendor from "./pages/LaborReportByVendor";
import NotFound from "./pages/NotFound";

// Admin Pages
import AdminDashboard from "./pages/admin/Dashboard";
import CustomersCRM from "./pages/admin/Customers";
import QuotesManagement from "./pages/admin/Quotes";
import OrdersManagement from "./pages/admin/Orders";
import SchedulePage from "./pages/admin/Schedule";
import InventoryPage from "./pages/admin/Inventory";
import BillingPage from "./pages/admin/Billing";
import ContentEditor from "./pages/admin/Content";
import CasesManagement from "./pages/admin/Cases";
import CaseDetailPage from "./pages/admin/CaseDetail";
import LaborReportsManagement from "./pages/admin/LaborReports";
import LaborReportDetailPage from "./pages/admin/LaborReportDetail";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Index />} />
          <Route path="/quote" element={<Quote />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/portal" element={<Portal />} />
          <Route path="/labor-report" element={<LaborReport />} />
          <Route path="/l/:slug" element={<LaborReportByVendor />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/cases" element={<CasesManagement />} />
          <Route path="/admin/cases/:id" element={<CaseDetailPage />} />
          <Route path="/admin/labor-reports" element={<LaborReportsManagement />} />
          <Route path="/admin/labor-reports/:id" element={<LaborReportDetailPage />} />
          <Route path="/admin/customers" element={<CustomersCRM />} />
          <Route path="/admin/quotes" element={<QuotesManagement />} />
          <Route path="/admin/orders" element={<OrdersManagement />} />
          <Route path="/admin/schedule" element={<SchedulePage />} />
          <Route path="/admin/inventory" element={<InventoryPage />} />
          <Route path="/admin/billing" element={<BillingPage />} />
          <Route path="/admin/content" element={<ContentEditor />} />

          {/* Catch-all */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
