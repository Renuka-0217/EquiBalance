import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  PlusCircle,
  Handshake,
  User,
  Settings,
  Search,
  Bell,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import EquiBalanceLogo from './EquiBalanceLogo';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/formatters';

export default function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: 'Dashboard', to: '/spaces', icon: LayoutDashboard, match: location.pathname === '/spaces' },
    { label: 'My Groups', to: '/spaces', icon: Users, match: location.pathname.startsWith('/spaces/') },
    { label: 'Home', to: '/', icon: PlusCircle, match: location.pathname === '/' },
    { label: 'Settlements', to: '/spaces', icon: Handshake, match: false },
    { label: 'Profile', to: '/spaces', icon: User, match: false },
    { label: 'Settings', to: '/spaces', icon: Settings, match: false },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-[#DDF2F8] via-[#F4EFE6] to-[#CBEAF2] text-[#1E2D35]">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-[#FDFBF7]/90 backdrop-blur-md border-r border-[#E6DEC8] p-5 justify-between sticky top-0 h-screen">
        <div>
          <Link to="/" className="block mb-8">
            <EquiBalanceLogo size="sm" />
          </Link>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                    item.match
                      ? 'bg-[#E2F2EB] text-[#1D6872] shadow-2xs'
                      : 'text-[#4D5F66] hover:bg-[#F5EFE4] hover:text-[#1E2D35]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2.5 rounded-2xl border border-[#E6DEC8] bg-[#FDFBF7] hover:bg-[#FDE6DF] hover:border-[#EABFB2] hover:text-[#9A3E2B] px-4 py-3 text-sm font-semibold text-[#4D5F66] transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Log Out</span>
        </button>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#162C35]/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-[#FDFBF7] h-full p-5 flex flex-col justify-between shadow-xl">
            <div>
              <div className="flex items-center justify-between mb-6">
                <EquiBalanceLogo size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-xl bg-[#F5EFE4] text-[#4D5F66]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold ${
                        item.match
                          ? 'bg-[#E2F2EB] text-[#1D6872]'
                          : 'text-[#4D5F66] hover:bg-[#F5EFE4]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2.5 rounded-2xl border border-[#E6DEC8] px-4 py-3 text-sm font-semibold text-[#4D5F66]"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Bar */}
        <header className="sticky top-0 z-30 bg-[#FDFBF7]/85 backdrop-blur-md border-b border-[#E6DEC8] px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-[#F5EFE4] text-[#1E2D35]"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="hidden sm:flex items-center gap-2 w-full rounded-full bg-[#F5EFE4] border border-[#E6DEC8] px-4 py-2 text-xs text-[#6B7A80]">
              <Search className="w-4 h-4 shrink-0" />
              <span className="truncate">Search groups, trips, expenses...</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              title="Notifications"
              className="w-9 h-9 rounded-full bg-[#F5EFE4] border border-[#E6DEC8] flex items-center justify-center text-[#4D5F66] hover:bg-[#EAE1D0] transition cursor-pointer"
            >
              <Bell className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 rounded-full bg-[#F5EFE4] border border-[#E6DEC8] pl-1.5 pr-3 py-1">
              <div className="w-7 h-7 rounded-full bg-[#EFEAF8] text-[#5B4882] font-bold text-xs flex items-center justify-center">
                {getInitials(user?.fullName || user?.email)}
              </div>
              <span className="hidden sm:inline text-xs font-semibold text-[#1E2D35] max-w-[130px] truncate">
                {user?.fullName || user?.email}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
