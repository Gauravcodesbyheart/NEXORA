import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Menu, X, Sun, Moon, ArrowRight, ShieldCheck, Globe } from 'lucide-react';
import NexoraLogo from '../components/NexoraLogo';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

const PUBLIC_NAV = [
  { label: 'Home', to: '/' },
  { label: 'Features', to: '/features' },
  { label: 'ERP Modules', to: '/modules' },
  { label: 'NEXORA AI', to: '/ai' },
  { label: 'Solutions', to: '/solutions' },
  { label: 'Integrations', to: '/integrations' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'Docs', to: '/docs' },
];

export default function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC] dark:bg-[#0B1020] text-[#182235] dark:text-slate-100 transition-colors">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-[#10172A]/85 nexora-glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center shrink-0">
            <NexoraLogo variant="navbar" className="h-9 sm:h-10" />
          </Link>

          <nav className="hidden xl:flex items-center gap-0.5 whitespace-nowrap">
            {PUBLIC_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-2.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? 'text-[#1769FF] dark:text-[#00B8FF] bg-[#1769FF]/10'
                      : 'text-[#64748B] dark:text-slate-300 hover:text-[#182235] dark:hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <button
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {user ? (
              <button
                onClick={() => navigate('/app/overview')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl nexora-gradient-bg text-white text-sm font-semibold shadow-glow hover:opacity-95 transition"
              >
                Open ERP Workspace <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[#182235] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl nexora-gradient-bg text-white text-sm font-semibold shadow-glow hover:opacity-95 transition"
                >
                  Get Started Free <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>

          <div className="flex xl:hidden items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 md:hidden"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setMobileOpen((o) => !o)}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="xl:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10172A] px-4 py-4 space-y-2">
            <div className="grid grid-cols-2 gap-1.5">
              {[...PUBLIC_NAV, { label: 'About', to: '/about' }, { label: 'FAQ', to: '/faq' }, { label: 'Contact', to: '/contact' }].map(
                (item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {item.label}
                  </Link>
                )
              )}
            </div>
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex gap-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 rounded-xl nexora-gradient-bg text-white text-sm font-semibold"
              >
                Get Started Free
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Enterprise Footer */}
      <footer className="bg-[#10172A] text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
            <div className="lg:col-span-2 space-y-4">
              <NexoraLogo variant="full" forceDarkBg className="h-14" />
              <p className="text-sm text-slate-400 max-w-md leading-relaxed">
                NEXORA unifies HRM, CRM, Finance, Inventory, Procurement, Manufacturing, Projects, Analytics, and NEXORA AI inside one secure cloud operating system.
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#00B8FF]" /> Role-Based Access Control
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-[#762BFF]" /> Cloud-Native SaaS Platform
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">Platform</h4>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li><Link to="/features" className="hover:text-white transition">Platform Features</Link></li>
                <li><Link to="/modules" className="hover:text-white transition">14 ERP Modules</Link></li>
                <li><Link to="/ai" className="hover:text-white transition">NEXORA AI Engine</Link></li>
                <li><Link to="/integrations" className="hover:text-white transition">Cloud Integrations</Link></li>
                <li><Link to="/pricing" className="hover:text-white transition">Subscription Plans</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">Solutions & Docs</h4>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li><Link to="/solutions" className="hover:text-white transition">Industry Solutions</Link></li>
                <li><Link to="/docs" className="hover:text-white transition">API & Architecture Docs</Link></li>
                <li><Link to="/faq" className="hover:text-white transition">Enterprise FAQ</Link></li>
                <li><Link to="/documentation" className="hover:text-white transition">Help Centre</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">Organization</h4>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li><Link to="/about" className="hover:text-white transition">About NEXORA</Link></li>
                <li><Link to="/contact" className="hover:text-white transition">Contact Sales & Support</Link></li>
                <li><Link to="/privacy" className="hover:text-white transition">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-white transition">Terms & Conditions</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>Copyright 2026 NEXORA — The All-in-One Business Operating System. Engineered by Team DDG Synergy.</p>
            <p>Demonstration metrics & sample enterprise entities are clearly labeled for product evaluation.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
