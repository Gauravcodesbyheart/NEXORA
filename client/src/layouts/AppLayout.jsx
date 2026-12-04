import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  BrainCircuit,
  Users,
  BriefcaseBusiness,
  Wallet,
  ChartNoAxesCombined,
  Package,
  ShoppingCart,
  Workflow,
  Factory,
  Megaphone,
  Files,
  Headset,
  MessageSquareShare,
  ChartPie,
  Settings,
  CreditCard,
  Search,
  Bell,
  Plus,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  Building2,
  LogOut,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';
import NexoraLogo from '../components/NexoraLogo';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../contexts/ToastContext';
import api from '../services/api';

const SIDEBAR_MODULES = [
  { label: 'Overview', to: '/app/overview', icon: LayoutDashboard },
  { label: 'NEXORA AI', to: '/app/ai', icon: BrainCircuit, badge: 'AI' },
  { label: 'CRM', to: '/app/crm', icon: Users },
  { label: 'HRM', to: '/app/hrm', icon: BriefcaseBusiness },
  { label: 'Finance', to: '/app/finance', icon: Wallet },
  { label: 'Sales', to: '/app/sales', icon: ChartNoAxesCombined },
  { label: 'Inventory', to: '/app/inventory', icon: Package },
  { label: 'Procurement', to: '/app/procurement', icon: ShoppingCart },
  { label: 'Projects', to: '/app/projects', icon: Workflow },
  { label: 'Manufacturing', to: '/app/manufacturing', icon: Factory },
  { label: 'Marketing', to: '/app/marketing', icon: Megaphone },
  { label: 'Documents', to: '/app/documents', icon: Files },
  { label: 'Support', to: '/app/support', icon: Headset },
  { label: 'Communication', to: '/app/communication', icon: MessageSquareShare },
  { label: 'Analytics', to: '/app/analytics', icon: ChartPie },
  { label: 'Billing & Plans', to: '/app/billing', icon: CreditCard },
  { label: 'Settings & Access', to: '/app/settings', icon: Settings },
];

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const { user, organization, organizations, switchOrganization, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    api
      .get('/notifications?limit=6')
      .then((res) => setNotifications(res.data.data || []))
      .catch(() => {});
  }, [organization?._id, location.pathname]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get(`/search?q=${encodeURIComponent(searchQuery)}`);
        setSearchResults(data.results || []);
      } catch (_) {}
    }, 200);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSwitchOrg = async (orgId) => {
    try {
      await switchOrganization(orgId);
      notify('Switched active workspace');
    } catch (err) {
      notify('Failed to switch organization', 'error');
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const activeCrumb = SIDEBAR_MODULES.find((m) => location.pathname.startsWith(m.to))?.label || 'Workspace';

  return (
    <div className="min-h-screen flex bg-[#F7F9FC] dark:bg-[#0B1020] text-[#182235] dark:text-slate-100">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col border-r border-slate-800 bg-[#10172A] text-slate-300 transition-all duration-200 shrink-0 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800/80">
          {collapsed ? (
            <NexoraLogo variant="symbol" className="h-9 mx-auto" />
          ) : (
            <NexoraLogo variant="navbar" forceDarkBg className="h-8" />
          )}
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-0.5">
          {SIDEBAR_MODULES.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                  isActive
                    ? 'nexora-gradient-bg text-white shadow-glow'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                }`
              }
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {!collapsed && (
                <span className="flex-1 truncate flex items-center justify-between">
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="px-1.5 py-0.5 rounded bg-white/15 text-[10px] font-bold text-[#00B8FF]">
                      {item.badge}
                    </span>
                  )}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-800/80">
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-rose-400 hover:bg-slate-800/70 transition"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 bg-[#10172A] text-white flex flex-col h-full z-10">
            <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800">
              <NexoraLogo variant="navbar" forceDarkBg className="h-8" />
              <button onClick={() => setMobileOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {SIDEBAR_MODULES.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                      isActive ? 'nexora-gradient-bg text-white' : 'text-slate-300 hover:bg-slate-800'
                    }`
                  }
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-[#10172A]/90 nexora-glass border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Global Search */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search customers, SKUs, invoices, employees, tickets..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-[#F7F9FC] dark:bg-slate-900/80 text-xs sm:text-sm focus:outline-none focus:border-[#1769FF]"
              />
              {searchResults.length > 0 && (
                <div className="absolute left-0 right-0 mt-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#10172A] shadow-2xl p-2 z-50 max-h-80 overflow-y-auto">
                  {searchResults.map((r, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSearchQuery('');
                        setSearchResults([]);
                        navigate(r.path);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="text-xs font-bold text-[#182235] dark:text-white">{r.title}</div>
                        <div className="text-[11px] text-[#64748B] dark:text-slate-400">{r.subtitle}</div>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-[#1769FF]/10 text-[#1769FF] dark:text-[#00B8FF] text-[10px] font-semibold">
                        {r.type}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Controls: Org Switcher, Quick Actions, AI Shortcut, Notifications, Theme, User */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Organization Switcher */}
            {organizations?.length > 0 && (
              <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900">
                <Building2 className="w-3.5 h-3.5 text-[#1769FF]" />
                <select
                  value={organization?._id || ''}
                  onChange={(e) => handleSwitchOrg(e.target.value)}
                  aria-label="Switch organization"
                  className="bg-transparent text-xs font-semibold focus:outline-none max-w-[180px] truncate"
                >
                  {organizations.map((o) => (
                    <option key={o._id} value={o._id} className="bg-white dark:bg-slate-900">
                      {o.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Quick Actions Menu */}
            <div className="relative">
              <button
                onClick={() => setQuickOpen((q) => !q)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-[#1769FF] transition"
              >
                <Plus className="w-3.5 h-3.5 text-[#1769FF]" /> Quick Create
              </button>
              {quickOpen && (
                <div
                  onMouseLeave={() => setQuickOpen(false)}
                  className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#10172A] shadow-xl p-1.5 z-50 text-xs"
                >
                  {[
                    ['New CRM Lead', '/app/crm'],
                    ['New Tax Invoice', '/app/sales'],
                    ['Add Employee', '/app/hrm'],
                    ['Record Expense', '/app/finance'],
                    ['Add Product SKU', '/app/inventory'],
                    ['Open Support Ticket', '/app/support'],
                  ].map(([lbl, path]) => (
                    <button
                      key={lbl}
                      onClick={() => {
                        setQuickOpen(false);
                        navigate(path);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-medium"
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* NEXORA AI Shortcut */}
            <button
              onClick={() => navigate('/app/ai')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl nexora-gradient-bg text-white text-xs font-semibold shadow-sm"
              title="Open NEXORA AI Copilot"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">NEXORA AI</span>
            </button>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#10172A] shadow-2xl p-3 z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                    <span className="text-xs font-bold">Real-Time Alerts</span>
                    <button
                      onClick={async () => {
                        await api.post('/notifications/mark-all-read');
                        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
                      }}
                      className="text-[11px] text-[#1769FF] font-semibold"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto">
                    {notifications.map((n) => (
                      <div key={n._id} className="py-2.5 text-xs">
                        <div className="font-semibold text-[#182235] dark:text-white">{n.title}</div>
                        <div className="text-[#64748B] dark:text-slate-400 mt-0.5 line-clamp-2">{n.message}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* User Badge */}
            <div className="hidden xl:flex items-center gap-2.5 pl-2 border-l border-slate-200 dark:border-slate-800">
              <div className="w-8 h-8 rounded-xl nexora-gradient-bg text-white text-xs font-bold flex items-center justify-center">
                {(user?.fullName || 'N').slice(0, 2).toUpperCase()}
              </div>
              <div className="leading-tight">
                <div className="text-xs font-bold text-[#182235] dark:text-white">{user?.fullName}</div>
                <div className="text-[10px] text-[#64748B] dark:text-slate-400">{user?.role}</div>
              </div>
            </div>
          </div>
        </header>

        {/* Breadcrumb Subbar */}
        <div className="px-4 sm:px-6 lg:px-8 pt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B] dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-medium text-[#182235] dark:text-slate-200">{organization?.name}</span>
            <span>/</span>
            <span className="font-semibold text-[#1769FF] dark:text-[#00B8FF]">{activeCrumb}</span>
          </div>
          {organization?.isDemo && (
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-[11px] font-medium">
              Demonstration workspace — sample data for evaluation
            </span>
          )}
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
