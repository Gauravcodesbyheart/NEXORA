import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';

import PublicLayout from './layouts/PublicLayout';
import AppLayout from './layouts/AppLayout';
import HomePage from './pages/HomePage';
import {
  AboutPage,
  FeaturesPage,
  ModulesShowcasePage,
  AICapabilitiesPage,
  SolutionsPage,
  IntegrationsPage,
  PricingPage,
  ContactPage,
  DocumentationPage,
  FAQPage,
  PrivacyPage,
  TermsPage,
  LoginPage,
  RegisterPage,
  ForgotPasswordPage,
} from './pages/PublicPages';

import OverviewModule from './modules/OverviewModule';
import NexoraAiModule from './modules/NexoraAiModule';
import { CrmModule, HrmModule, FinanceModule, InventoryModule, SalesModule, ProcurementModule } from './modules/CoreModulesA';
import {
  ProjectsModule,
  ManufacturingModule,
  MarketingModule,
  DocumentsModule,
  SupportModule,
  CommunicationModule,
  AnalyticsModule,
  BillingModule,
  SettingsModule,
} from './modules/CoreModulesB';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F9FC] dark:bg-[#0B1020] text-sm font-semibold text-[#1769FF]">
        Initializing NEXORA Enterprise Workspace...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Marketing Website (All 16 Pages) */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/features" element={<FeaturesPage />} />
                <Route path="/modules" element={<ModulesShowcasePage />} />
                <Route path="/ai" element={<AICapabilitiesPage />} />
                <Route path="/solutions" element={<SolutionsPage />} />
                <Route path="/integrations" element={<IntegrationsPage />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/docs" element={<DocumentationPage />} />
                <Route path="/faq" element={<FAQPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/terms" element={<TermsPage />} />
              </Route>

              {/* Authenticated Multi-Tenant ERP Application */}
              <Route
                path="/app"
                element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/app/overview" replace />} />
                <Route path="overview" element={<OverviewModule />} />
                <Route path="ai" element={<NexoraAiModule />} />
                <Route path="crm" element={<CrmModule />} />
                <Route path="hrm" element={<HrmModule />} />
                <Route path="finance" element={<FinanceModule />} />
                <Route path="sales" element={<SalesModule />} />
                <Route path="inventory" element={<InventoryModule />} />
                <Route path="procurement" element={<ProcurementModule />} />
                <Route path="projects" element={<ProjectsModule />} />
                <Route path="manufacturing" element={<ManufacturingModule />} />
                <Route path="marketing" element={<MarketingModule />} />
                <Route path="documents" element={<DocumentsModule />} />
                <Route path="support" element={<SupportModule />} />
                <Route path="communication" element={<CommunicationModule />} />
                <Route path="analytics" element={<AnalyticsModule />} />
                <Route path="billing" element={<BillingModule />} />
                <Route path="settings" element={<SettingsModule />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
