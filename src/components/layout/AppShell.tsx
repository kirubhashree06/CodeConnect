import React, { useMemo, useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  Code2,
  MessageSquareMore,
  Upload,
  HelpCircle,
  Bookmark,
  MessagesSquare,
  Bell,
  User,
  Settings,
  Users,
  BarChart3,
  ShieldAlert,
  FileCode2,
  Flag,
  FolderKanban,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  ChevronDown,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { UserRole } from '../../types';
import { BrandMark } from '../common/BrandMark';
import { Avatar } from '../common/Avatar';
import { getDashboardPathForRole, getRoleLabel } from '../../utils/format';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  badge?: number;
}

function getNavItems(role: UserRole, unreadCount: number, pendingReports: number): NavItem[] {
  if (role === 'TEAM_LEADER') {
    return [
      { label: 'Dashboard', to: '/leader', icon: LayoutDashboard },
      { label: 'Team Members', to: '/leader/team', icon: Users },
      { label: 'Team Contributions', to: '/leader/contributions', icon: FileCode2 },
      { label: 'Knowledge Analytics', to: '/leader/analytics', icon: BarChart3 },
      { label: 'Content Review', to: '/leader/review', icon: ShieldAlert, badge: pendingReports },
      { label: 'Code Snippets', to: '/snippets', icon: Code2 },
      { label: 'Questions & Answers', to: '/questions', icon: MessageSquareMore },
      { label: 'Discussions', to: '/discussions', icon: MessagesSquare },
      { label: 'Notifications', to: '/notifications', icon: Bell, badge: unreadCount },
      { label: 'Profile', to: '/profile', icon: User },
      { label: 'Settings', to: '/settings', icon: Settings },
    ];
  }

  if (role === 'ADMIN') {
    return [
      { label: 'Dashboard', to: '/admin', icon: LayoutDashboard },
      { label: 'User Management', to: '/admin/users', icon: Users },
      { label: 'Snippet Management', to: '/admin/snippets', icon: Code2 },
      { label: 'Question Management', to: '/admin/questions', icon: MessageSquareMore },
      { label: 'Content Moderation', to: '/admin/moderation', icon: ShieldAlert, badge: pendingReports },
      { label: 'Reports', to: '/admin/reports', icon: Flag },
      { label: 'Categories', to: '/admin/categories', icon: FolderKanban },
      { label: 'Analytics', to: '/admin/analytics', icon: TrendingUp },
      { label: 'Notifications', to: '/notifications', icon: Bell, badge: unreadCount },
      { label: 'Profile', to: '/profile', icon: User },
      { label: 'Settings', to: '/settings', icon: Settings },
    ];
  }

  return [
    { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { label: 'Explore', to: '/explore', icon: Compass },
    { label: 'Code Snippets', to: '/snippets', icon: Code2 },
    { label: 'Questions & Answers', to: '/questions', icon: MessageSquareMore },
    { label: 'Upload Snippet', to: '/snippets/new', icon: Upload },
    { label: 'Ask Question', to: '/questions/ask', icon: HelpCircle },
    { label: 'Bookmarks', to: '/bookmarks', icon: Bookmark },
    { label: 'Discussions', to: '/discussions', icon: MessagesSquare },
    { label: 'Notifications', to: '/notifications', icon: Bell, badge: unreadCount },
    { label: 'My Profile', to: '/profile', icon: User },
    { label: 'Settings', to: '/settings', icon: Settings },
  ];
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { currentUser, logout, loginAsDemo } = useAuth();
  const { notifications, reports, theme, setTheme, addRecentSearch, showToast } = useAppData();
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const isMac = useMemo(
    () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent),
    []
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );
  const pendingReports = useMemo(
    () => reports.filter((r) => r.status === 'pending').length,
    [reports]
  );

  const role: UserRole = currentUser?.role ?? 'DEVELOPER';
  const navItems = useMemo(
    () => getNavItems(role, unreadCount, pendingReports),
    [role, unreadCount, pendingReports]
  );

  useEffect(() => {
    setMobileOpen(false);
    setMobileSearchOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (mobileSearchOpen) {
      mobileSearchInputRef.current?.focus();
    }
  }, [mobileSearchOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setProfileMenuOpen(false);
        setMobileSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, []);

  const currentPageLabel = useMemo(() => {
    const matched = navItems.find(
      (item) =>
        location.pathname === item.to ||
        (item.to !== '/dashboard' &&
          item.to !== '/leader' &&
          item.to !== '/admin' &&
          location.pathname.startsWith(`${item.to}/`))
    );
    return matched?.label || 'CodeConnect';
  }, [navItems, location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleSearchShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    };
    window.addEventListener('keydown', handleSearchShortcut);
    return () => window.removeEventListener('keydown', handleSearchShortcut);
  }, []);

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      navigate('/explore');
      return;
    }
    addRecentSearch(q);
    navigate(`/explore?q=${encodeURIComponent(q)}`);
  };

  const handleSwitchRole = (targetRole: UserRole) => {
    const nextUser = loginAsDemo(targetRole);
    setProfileMenuOpen(false);
    showToast(`Switched to ${nextUser.name} (${getRoleLabel(nextUser.role)}).`, 'info');
    navigate(getDashboardPathForRole(nextUser.role), { replace: true });
  };

  const handleLogout = () => {
    setProfileMenuOpen(false);
    logout();
    showToast('You have been signed out.', 'info');
    navigate('/login', { replace: true });
  };

<<<<<<< HEAD
  const renderSidebarLinks = (isCollapsed: boolean) => (
    <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
=======
  const renderSidebarLinks = (isCollapsed: boolean, label = 'Primary navigation') => (
    <nav aria-label={label} className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
>>>>>>> origin/main
      {navItems.map((item) => {
        const Icon = item.icon;
        const exactMatch =
          item.to === '/dashboard' ||
          item.to === '/leader' ||
          item.to === '/admin' ||
          item.to === '/snippets' ||
          item.to === '/questions';
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={exactMatch}
            title={isCollapsed ? item.label : undefined}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-medium transition-colors whitespace-nowrap ${
                isCollapsed ? 'justify-center px-2' : ''
              } ${
                isActive
                  ? 'bg-[#3B82F6] text-white shadow-sm shadow-blue-950/30'
                  : 'text-slate-300 hover:bg-[#1E293B] hover:text-white'
              }`
            }
          >
            <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.85} />
            {!isCollapsed && (
              <span className="flex-1 truncate">{item.label}</span>
            )}
            {!isCollapsed && item.badge !== undefined && item.badge > 0 && (
              <span className="font-mono text-[11px] font-semibold bg-white/15 px-1.5 py-0.5 rounded text-white tabular-nums">
                {item.badge}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-[#3B82F6] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>
      {/* Deep navy enterprise sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 sticky top-0 h-screen bg-[#111827] text-slate-100 border-r border-[#1E293B] transition-all duration-200 ${
          collapsed ? 'w-[74px]' : 'w-[256px]'
        }`}
      >
        <div
          className={`flex h-16 items-center border-b border-[#1E293B] px-4 ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <NavLink to={getDashboardPathForRole(role)}>
            <BrandMark compact={collapsed} inverted />
          </NavLink>
          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-[#1E293B] hover:text-white transition-colors"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {renderSidebarLinks(collapsed)}

        <div className="border-t border-[#1E293B] p-3">
          {collapsed ? (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              className="flex w-full items-center justify-center rounded-lg p-2 text-slate-400 hover:bg-[#1E293B] hover:text-white"
              aria-label="Expand sidebar"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          ) : (
            <div className="flex items-center justify-between gap-2 rounded-xl bg-[#1E293B]/70 px-3 py-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <Avatar user={currentUser || undefined} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-white">
                    {currentUser?.name}
                  </p>
                  <p className="truncate text-[11px] text-slate-400">
                    {getRoleLabel(role)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-700/70 hover:text-rose-400 transition-colors shrink-0"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 max-w-[82vw] flex-col bg-[#111827] text-white h-full shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-[#1E293B] px-4">
              <BrandMark inverted />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-[#1E293B] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderSidebarLinks(false, 'Mobile navigation')}
            <div className="border-t border-[#1E293B] p-3">
              <div className="mb-2 flex items-center gap-2.5 rounded-xl bg-[#1E293B]/70 px-3 py-2">
                <Avatar user={currentUser || undefined} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-white">
                    {currentUser?.name}
                  </p>
                  <p className="truncate text-[11px] text-slate-400">
                    {getRoleLabel(role)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-rose-400 hover:bg-rose-500/10"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main viewport column */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-[#1E293B] bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex flex-1 items-center gap-2.5 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="inline-flex lg:hidden items-center justify-center rounded-lg p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1E293B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                aria-label="Open navigation menu"
                aria-expanded={mobileOpen}
              >
                <Menu className="h-5 w-5" />
              </button>

              <span className="truncate text-sm font-semibold text-[#0F172A] dark:text-white sm:hidden">
                {currentPageLabel}
              </span>

              <form onSubmit={handleGlobalSearch} className="relative hidden sm:block flex-1 max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search snippets, questions, or solutions..."
                  aria-label="Global search"
                  aria-keyshortcuts="Control+K Meta+K"
                  className="h-9 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#1E293B] pl-9 pr-16 text-sm text-[#0F172A] dark:text-slate-100 placeholder:text-slate-400 transition-colors focus:border-[#3B82F6] focus:bg-white dark:focus:bg-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/15"
                />
                <kbd className="pointer-events-none inline-flex items-center gap-0.5 absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#0F172A] px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-400 dark:text-slate-300">
                  {isMac ? '⌘K' : 'Ctrl K'}
                </kbd>
              </form>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setMobileSearchOpen((v) => !v)}
                className="flex sm:hidden h-9 w-9 items-center justify-center rounded-lg text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1E293B] hover:text-[#0F172A] dark:hover:text-white transition-colors"
                aria-label={mobileSearchOpen ? 'Close search bar' : 'Open search bar'}
                aria-expanded={mobileSearchOpen}
              >
                {mobileSearchOpen ? <X className="h-[18px] w-[18px]" /> : <Search className="h-[18px] w-[18px]" />}
              </button>
            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1E293B] hover:text-[#0F172A] dark:hover:text-white transition-colors"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
            </button>

            <button
              type="button"
              onClick={() => navigate('/notifications')}
              className="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1E293B] hover:text-[#0F172A] dark:hover:text-white transition-colors"
              aria-label="Notifications"
            >
              <Bell className="h-[18px] w-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#3B82F6] px-1 font-mono text-[10px] font-semibold text-white tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-lg p-1 pr-2 transition-colors hover:bg-slate-100 dark:hover:bg-[#1E293B]"
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
              >
                <Avatar user={currentUser || undefined} size="sm" />
                <div className="hidden sm:block text-left leading-tight">
                  <p className="text-xs font-semibold text-[#0F172A] dark:text-white max-w-[130px] truncate">
                    {currentUser?.name}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {getRoleLabel(role)}
                  </p>
                </div>
                <ChevronDown className="hidden sm:inline h-3.5 w-3.5 text-slate-400" />
              </button>

              {profileMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] p-2 shadow-xl shadow-slate-900/10 dark:shadow-black/40 z-40"
                >
                  <div className="border-b border-slate-100 dark:border-slate-800 px-3 py-2.5">
                    <p className="text-sm font-semibold text-[#0F172A] dark:text-white truncate">
                      {currentUser?.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {currentUser?.email}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-[#3B82F6]">
                      {getRoleLabel(role)} · {currentUser?.department}
                    </p>
                  </div>

                  <div className="py-1.5 border-b border-slate-100 dark:border-slate-800">
                    <NavLink
                      to="/profile"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1E293B]"
                    >
                      <User className="h-4 w-4 text-slate-400" />
                      <span>My Profile</span>
                    </NavLink>
                    <NavLink
                      to="/settings"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1E293B]"
                    >
                      <Settings className="h-4 w-4 text-slate-400" />
                      <span>Settings</span>
                    </NavLink>
                  </div>

                  <div className="py-1.5 border-b border-slate-100 dark:border-slate-800">
                    <p className="px-3 py-1 text-[11px] font-medium text-slate-400">
                      Switch Demo Account
                    </p>
                    {(['ADMIN', 'TEAM_LEADER', 'DEVELOPER'] as UserRole[]).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => handleSwitchRole(r)}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-xs transition-colors ${
                          role === r
                            ? 'bg-[#3B82F6]/10 text-[#3B82F6] font-semibold'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1E293B]'
                        }`}
                      >
                        <span>{getRoleLabel(r)}</span>
                        {role === r && <span>Active</span>}
                      </button>
                    ))}
                  </div>

                  <div className="pt-1.5">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
            </div>
          </div>

          {mobileSearchOpen && (
            <div className="sm:hidden border-t border-slate-200 dark:border-[#1E293B] px-4 py-2.5 bg-white dark:bg-[#111827]">
              <form onSubmit={handleGlobalSearch} className="relative flex items-center gap-2">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  ref={mobileSearchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search snippets, questions, or solutions..."
                  aria-label="Global search"
                  className="h-10 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#1E293B] pl-9 pr-3 text-sm text-[#0F172A] dark:text-slate-100 placeholder:text-slate-400 focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/15"
                />
                <button
                  type="submit"
                  className="h-10 shrink-0 rounded-lg bg-[#3B82F6] px-3.5 text-xs font-semibold text-white hover:bg-blue-600 transition-colors"
                >
                  Go
                </button>
              </form>
            </div>
          )}
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 animate-page-enter focus:outline-none"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
