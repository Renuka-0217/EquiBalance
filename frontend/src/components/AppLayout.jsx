import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  PlusCircle,
  Scale,
  History,
  FileBarChart2,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  CheckCheck,
  Receipt,
  ArrowRight,
  Trash2,
} from 'lucide-react';
import CoastalBrandLogo from './CoastalBrandLogo';
import ProfileStickerModal from './ProfileStickerModal';
import UserAvatar from './UserAvatar';
import { useEquiBalance, formatINR } from '../context/EquiBalanceContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/groups', label: 'My Groups', icon: Users },
  { to: '/add-expense', label: 'Add Expense', icon: PlusCircle },
  { to: '/settlement', label: 'Smart Settlement', icon: Scale },
  { to: '/history', label: 'Expense History', icon: History },
  { to: '/summary', label: 'Trip Summary', icon: FileBarChart2 },
];

function readDarkMode() {
  try {
    const raw = localStorage.getItem('equibalance_settings');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (typeof parsed.darkMode === 'boolean') return parsed.darkMode;
    }
    return localStorage.getItem('equibalance_theme') === 'dark';
  } catch {
    return false;
  }
}

export default function AppLayout({ children }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const {
    user,
    setIsAuthenticated,
    expenses = [],
    settlements = [],
    groups = [],
  } = useEquiBalance();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [stickerModalOpen, setStickerModalOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(readDarkMode);

  const [readIds, setReadIds] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('equibalance_read_notifs') || '[]'
      );
    } catch {
      return [];
    }
  });

  const [dismissedIds, setDismissedIds] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('equibalance_dismissed_notifs') || '[]'
      );
    } catch {
      return [];
    }
  });

  const notifRef = useRef(null);

  useEffect(() => {
    const syncTheme = () => {
      const isDark = readDarkMode();
      setDarkMode(isDark);
      document.documentElement.classList.toggle('dark', isDark);
    };
    syncTheme();
    window.addEventListener('storage', syncTheme);
    window.addEventListener('equibalance-theme-change', syncTheme);
    return () => {
      window.removeEventListener('storage', syncTheme);
      window.removeEventListener('equibalance-theme-change', syncTheme);
    };
  }, []);

  useEffect(() => {
    const onOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const notifications = useMemo(() => {
    const groupMap = Object.fromEntries(
      groups.map((g) => [String(g.id), g.name])
    );
    const items = [];

    for (const st of settlements.slice(0, 6)) {
      const status = String(st.status || '').toUpperCase();
      items.push({
        id: `st-${st.id}`,
        title:
          status === 'PENDING'
            ? 'Receipt confirmation needed'
            : status === 'COMPLETED'
            ? 'Settlement completed'
            : 'Settlement update',
        subtitle: `${groupMap[String(st.groupId)] || 'Group'} • ${formatINR(
          st.amount
        )}`,
        to: '/settlement',
        badge: status === 'PENDING' ? 'Action' : 'Settled',
        type: status === 'PENDING' ? 'action' : 'settled',
      });
    }

    for (const exp of expenses.slice(0, 6)) {
      items.push({
        id: `exp-${exp.id}`,
        title: exp.name || 'New expense added',
        subtitle: `${groupMap[String(exp.groupId)] || 'Group'} • ${formatINR(
          exp.amount
        )}`,
        to: exp.groupId ? `/groups/${exp.groupId}` : '/history',
        badge: 'Expense',
        type: 'expense',
      });
    }

    return items
      .filter((item) => !dismissedIds.includes(item.id))
      .slice(0, 10);
  }, [expenses, settlements, groups, dismissedIds]);

  const newNotifs = notifications.filter((n) => !readIds.includes(n.id));
  const earlierNotifs = notifications.filter((n) => readIds.includes(n.id));
  const unreadCount = newNotifs.length;

  const markAllRead = () => {
    const allIds = Array.from(
      new Set([...readIds, ...notifications.map((n) => n.id)])
    );
    setReadIds(allIds);
    localStorage.setItem('equibalance_read_notifs', JSON.stringify(allIds));
  };

  const dismissOne = (e, id) => {
    e.stopPropagation();
    const next = Array.from(new Set([...dismissedIds, id]));
    setDismissedIds(next);
    localStorage.setItem('equibalance_dismissed_notifs', JSON.stringify(next));
  };

  const clearAll = () => {
    const allIds = Array.from(
      new Set([...dismissedIds, ...notifications.map((n) => n.id)])
    );
    setDismissedIds(allIds);
    localStorage.setItem('equibalance_dismissed_notifs', JSON.stringify(allIds));
  };

  const openNotification = (item) => {
    if (!readIds.includes(item.id)) {
      const next = [...readIds, item.id];
      setReadIds(next);
      localStorage.setItem('equibalance_read_notifs', JSON.stringify(next));
    }
    setNotifOpen(false);
    navigate(item.to);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    navigate('/login');
  };

  const renderNavLinks = (onNavigate) => (
    <nav className="space-y-1.5 mt-6 flex-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active =
          pathname === item.to ||
          (item.to === '/groups' && pathname.startsWith('/groups/'));

        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-2xl px-4 py-2.5 font-label text-sm font-semibold transition ${
              active
                ? 'bg-[#285B66] text-[#FFFCF5] shadow-xs'
                : 'text-[#285B66]/85 dark:text-slate-200 hover:bg-[#F4E8D3]/70 dark:hover:bg-slate-800'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  const renderNotifRow = (item, isUnread) => (
    <div
      key={item.id}
      onClick={() => openNotification(item)}
      className={`group px-4 py-3 flex items-center justify-between gap-2 transition cursor-pointer ${
        isUnread
          ? 'bg-[#F8E9A9]/25 dark:bg-slate-800/80 hover:bg-[#F8E9A9]/40 dark:hover:bg-slate-800'
          : 'hover:bg-[#F4E8D3]/40 dark:hover:bg-slate-800/40'
      }`}
    >
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
            item.type === 'action'
              ? 'bg-[#F3A99A]/45 text-[#8A3222] dark:bg-rose-500/20 dark:text-rose-200'
              : 'bg-[#B8DCCB]/60 text-[#24664E] dark:bg-emerald-500/20 dark:text-emerald-200'
          }`}
        >
          {item.type === 'action' ? (
            <Scale className="w-4 h-4" />
          ) : (
            <Receipt className="w-4 h-4" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold truncate flex items-center gap-1.5 text-[#285B66] dark:text-slate-100">
            <span className="truncate">{item.title}</span>
            {isUnread && (
              <span className="w-2 h-2 rounded-full bg-[#E07A67] shrink-0" />
            )}
          </p>
          <p className="text-[11px] text-[#285B66]/70 dark:text-slate-400 truncate mt-0.5">
            {item.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={(e) => dismissOne(e, item.id)}
          title="Dismiss notification"
          className="w-6 h-6 rounded-full flex items-center justify-center text-[#285B66]/45 dark:text-slate-500 hover:bg-[#F3A99A]/35 hover:text-[#8A3222] dark:hover:bg-slate-700 dark:hover:text-slate-200 transition cursor-pointer"
          aria-label="Dismiss"
        >
          <X className="w-3.5 h-3.5" />
        </button>
        <ArrowRight className="w-3.5 h-3.5 opacity-50" />
      </div>
    </div>
  );

  const settingsActive = pathname === '/settings';

  return (
    <div
      className={`min-h-screen flex transition-colors ${
        darkMode
          ? 'bg-slate-950 text-slate-100'
          : 'goa-page-bg text-[#285B66]'
      }`}
    >
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col w-64 shrink-0 border-r p-5 sticky top-0 h-screen ${
          darkMode
            ? 'bg-slate-900/95 border-slate-800 text-slate-100'
            : 'bg-[#FFFCF5]/95 border-[#285B66]/12 text-[#285B66]'
        }`}
      >
        <Link to="/" className="shrink-0">
          <CoastalBrandLogo />
        </Link>

        {renderNavLinks()}

        <div className="pt-4 border-t border-[#F4E8D3] dark:border-slate-800 space-y-1">
          <button
            type="button"
            onClick={() => setStickerModalOpen(true)}
            className="w-full flex items-center gap-3 rounded-2xl px-4 py-2 font-label text-sm font-semibold opacity-85 hover:bg-[#F4E8D3]/60 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <User className="w-4 h-4" />
            <span>Profile</span>
          </button>
          <Link
            to="/settings"
            className={`flex items-center gap-3 rounded-2xl px-4 py-2 font-label text-sm font-semibold transition ${
              settingsActive
                ? 'bg-[#285B66] text-[#FFFCF5] shadow-xs'
                : 'opacity-85 hover:bg-[#F4E8D3]/60 dark:hover:bg-slate-800'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 rounded-2xl px-4 py-2 font-label text-sm font-semibold text-[#B84A39] hover:bg-[#F3A99A]/25 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#193840]/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className={`relative z-10 w-64 max-w-[80vw] h-full p-5 flex flex-col shadow-2xl ${
              darkMode
                ? 'bg-slate-900 text-slate-100'
                : 'bg-[#FFFCF5] text-[#285B66]'
            }`}
          >
            <div className="flex items-center justify-between">
              <CoastalBrandLogo compact />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F4E8D3] dark:bg-slate-800 flex items-center justify-center cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {renderNavLinks(() => setMobileOpen(false))}

            <div className="pt-3 border-t border-[#F4E8D3] dark:border-slate-800 space-y-1">
              <Link
                to="/settings"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-2xl px-4 py-2.5 font-label text-sm font-semibold transition ${
                  settingsActive
                    ? 'bg-[#285B66] text-[#FFFCF5]'
                    : 'hover:bg-[#F4E8D3]/60 dark:hover:bg-slate-800'
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 rounded-2xl px-4 py-2.5 font-label text-sm font-semibold text-[#B84A39] bg-[#F3A99A]/20"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header
          className={`sticky top-0 z-30 backdrop-blur-md border-b px-4 sm:px-8 h-16 flex items-center justify-between gap-4 ${
            darkMode
              ? 'bg-slate-900/90 border-slate-800'
              : 'bg-[#FFFCF5]/85 border-[#285B66]/10'
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden w-9 h-9 rounded-xl bg-[#F4E8D3] dark:bg-slate-800 flex items-center justify-center cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden">
              <CoastalBrandLogo />
            </div>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            {/* Instagram-style Notifications Bell & Popover */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative w-9 h-9 rounded-full bg-[#F4E8D3]/80 dark:bg-slate-800 hover:bg-[#F4E8D3] flex items-center justify-center transition cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E07A67] text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  className={`absolute right-0 mt-2 w-80 sm:w-96 rounded-3xl border shadow-2xl z-50 overflow-hidden ${
                    darkMode
                      ? 'bg-slate-900 border-slate-700 text-slate-100'
                      : 'bg-[#FFFCF5] border-[#285B66]/15 text-[#285B66]'
                  }`}
                >
                  <div className="px-4 py-3 border-b border-[#F4E8D3] dark:border-slate-800 flex items-center justify-between gap-2">
                    <span className="font-heading text-sm font-bold">
                      Notifications
                    </span>
                    <div className="flex items-center gap-3">
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllRead}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#24664E] dark:text-emerald-300 hover:underline cursor-pointer"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          <span>Mark read</span>
                        </button>
                      )}
                      {notifications.length > 0 && (
                        <button
                          type="button"
                          onClick={clearAll}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#8A3222] dark:text-rose-300 hover:underline cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Clear all</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center">
                        <Bell className="w-7 h-7 mx-auto mb-2 opacity-30" />
                        <p className="text-xs font-semibold opacity-70">
                          You're all caught up!
                        </p>
                      </div>
                    ) : (
                      <>
                        {newNotifs.length > 0 && (
                          <div>
                            <div className="px-4 pt-3 pb-1 text-[10px] font-label font-bold uppercase tracking-wider text-[#285B66]/60 dark:text-slate-400">
                              New
                            </div>
                            <div className="divide-y divide-[#F4E8D3]/70 dark:divide-slate-800">
                              {newNotifs.map((item) =>
                                renderNotifRow(item, true)
                              )}
                            </div>
                          </div>
                        )}

                        {earlierNotifs.length > 0 && (
                          <div>
                            <div className="px-4 pt-3 pb-1 text-[10px] font-label font-bold uppercase tracking-wider text-[#285B66]/60 dark:text-slate-400">
                              Earlier
                            </div>
                            <div className="divide-y divide-[#F4E8D3]/70 dark:divide-slate-800">
                              {earlierNotifs.map((item) =>
                                renderNotifRow(item, false)
                              )}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setStickerModalOpen(true)}
              title="Click to edit profile sticker"
              className="group flex items-center gap-2.5 rounded-full pr-2 py-0.5 hover:bg-[#F4E8D3]/60 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <span className="relative">
                <UserAvatar user={user} email={user?.email} size="sm" />
                <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#285B66] text-[#FFFCF5] text-[9px] font-bold flex items-center justify-center border border-[#FFFCF5]">
                  ✎
                </span>
              </span>
              <span className="hidden sm:inline font-label text-sm font-bold">
                {user?.name}
              </span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      <ProfileStickerModal
        open={stickerModalOpen}
        onClose={() => setStickerModalOpen(false)}
      />
    </div>
  );
}
