import { BrowserRouter, Routes, Route } from "react-router-dom";
import PageTransition from "./components/PageTransition";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Invoices from "./pages/Invoices";
import Expenses from "./pages/Expenses";
import MainLayout from "./components/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import BusinessContacts from "./pages/BusinessContacts";
import CompanySettings from "./pages/CompanySettings";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import ResetPassword from "./pages/ResetPassword";
import BizAdvisor from "./pages/BizAdvisor";

export default function App() {
  return (
    <BrowserRouter>
    <PageTransition>
      <Routes>
        {/* Public */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        {/* <Route path="/login" element={<Login />} />
        <Route path="/" element={<Login />} /> */}

        <Route path="/reset-password" element={<ResetPassword />} />


        {/* Private */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <MainLayout><Dashboard /></MainLayout>
          </ProtectedRoute>
        } />

        <Route path="/invoices" element={
          <ProtectedRoute>
            <MainLayout><Invoices /></MainLayout>
          </ProtectedRoute>
        } />

        <Route path="/expenses" element={
          <ProtectedRoute>
            <MainLayout><Expenses /></MainLayout>
          </ProtectedRoute>
        } />

        <Route path="/business" element={
          <ProtectedRoute>
            <MainLayout><BusinessContacts /></MainLayout>
          </ProtectedRoute>
        } />

        <Route path="/company" element={
          <ProtectedRoute>
            <MainLayout><CompanySettings /></MainLayout>
          </ProtectedRoute>
        } />

        <Route path="/reports" element={
          <ProtectedRoute>
            <MainLayout><Reports /></MainLayout>
          </ProtectedRoute>
        } />

        <Route path="/settings" element={
          <ProtectedRoute>
            <MainLayout><Settings /></MainLayout>
          </ProtectedRoute>
        } />

        <Route path="/advisor" element={
          <ProtectedRoute>
            <MainLayout><BizAdvisor /></MainLayout>
          </ProtectedRoute>
        } />


      </Routes>
    </PageTransition>
    </BrowserRouter>
  );
}
