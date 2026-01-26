import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";

// Pages
import Index from "./pages/Index";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import PatientsList from "./pages/patients/PatientsList";
import NewPatient from "./pages/patients/NewPatient";
import AllPatients from "./pages/patients/AllPatients";
import DoctorPatients from "./pages/doctor/DoctorPatients";
import MedicinesList from "./pages/medicines/MedicinesList";
import EarningsPage from "./pages/earnings/EarningsPage";
import PrescriptionsPage from "./pages/prescriptions/PrescriptionsPage";
import BillingPage from "./pages/billing/BillingPage";
import BillsHistory from "./pages/billing/BillsHistory";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/patients" element={<PatientsList />} />
            <Route path="/patients/new" element={<NewPatient />} />
            <Route path="/patients/all" element={<AllPatients />} />
            <Route path="/doctor/patients" element={<DoctorPatients />} />
            <Route path="/medicines" element={<MedicinesList />} />
            <Route path="/earnings" element={<EarningsPage />} />
            <Route path="/prescriptions" element={<PrescriptionsPage />} />
            <Route path="/billing" element={<BillingPage />} />
            <Route path="/billing/history" element={<BillsHistory />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
