import { useState } from 'react';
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
} from 'lucide-react';
import CoastalBrandLogo from './CoastalBrandLogo';
import AvatarSticker from './AvatarSticker';
import ProfileStickerModal from './ProfileStickerModal';
import { useEquiBalance } from '../context/EquiBalanceContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/groups', label: 'My Groups', icon: Users },
  { to: '/add-expense', label: 'Add Expense', icon: PlusCircle },
  { to: '/settlement', label: 'Smart Settlement', icon: Scale },
  { to: '/history', label: 'Expense History', icon: History },
  { to: '/summary', label: 'Trip Summary', icon: FileBarChart2 },
];

export default function AppLayout({ children }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, setIsAuthenticated } = useEquiBalance();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [stickerModalOpen, setStickerModalOpen] = useState(false);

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
                : 'text-[#285B66]/85 hover:bg-[#F4E8D3]/70 hover:text-[#285B66]'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen goa-page-bg text-[#285B66] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-[#FFFCF5]/95 border-r border-[#285B66]/12 p-5 sticky top-0 h-screen">
        <Link to="/" className="shrink-0">
          <CoastalBrandLogo />
        </Link>

        {renderNavLinks()}

        <div className="pt-4 border-t border-[#F4E8D3] space-y-1">
          <button
            type="button"
            onClick={() => setStickerModalOpen(true)}
            className="w-full flex items-center gap-3 rounded-2xl px-4 py-2 font-label text-sm font-semibold text-[#285B66]/80 hover:bg-[#F4E8D3]/60 transition cursor-pointer"
          >
            <User className="w-4 h-4" />
            <span>Profile</span>
          </button>
          <Link
            to="/dashboard"
            className="flex items-center gap-3 rounded-2xl px-4 py-2 font-label text-sm font-semibold text-[#285B66]/80 hover:bg-[#F4E8D3]/60 transition"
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
          <aside className="relative z-10 w-64 max-w-[80vw] bg-[#FFFCF5] h-full p-5 flex flex-col shadow-2xl">
            <div className="flex items-center justify-between">
              <CoastalBrandLogo compact />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F4E8D3] flex items-center justify-center text-[#285B66]"
                aria-label="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {renderNavLinks(() => setMobileOpen(false))}

            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 w-full flex items-center gap-3 rounded-2xl px-4 py-2.5 font-label text-sm font-semibold text-[#B84A39] bg-[#F3A99A]/20"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Mobile / Utility Bar */}
        <header className="sticky top-0 z-30 bg-[#FFFCF5]/85 backdrop-blur-md border-b border-[#285B66]/10 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden w-9 h-9 rounded-xl bg-[#F4E8D3] flex items-center justify-center text-[#285B66]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden">
              <CoastalBrandLogo />
            </div>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <button
              type="button"
              className="relative w-9 h-9 rounded-full bg-[#F4E8D3]/80 hover:bg-[#F4E8D3] flex items-center justify-center text-[#285B66] transition cursor-pointer"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#E07A67]" />
            </button>

            <button
              type="button"
              onClick={() => setStickerModalOpen(true)}
              title="Click to edit profile sticker"
              className="group flex items-center gap-2.5 rounded-full pr-2 py-0.5 hover:bg-[#F4E8D3]/60 transition cursor-pointer"
            >
              <span className="relative">
                <AvatarSticker size="sm" stickerId={user?.avatarSticker || 'wave'} />
                <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#285B66] text-[#FFFCF5] text-[9px] font-bold flex items-center justify-center border border-[#FFFCF5]">
                  ✎
                </span>
              </span>
              <span className="hidden sm:inline font-label text-sm font-bold text-[#285B66]">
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
