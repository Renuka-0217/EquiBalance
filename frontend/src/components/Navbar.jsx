import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Layers, LogOut, Scale, Home } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/formatters';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const isSpacesActive = location.pathname.startsWith('/spaces');

  return (
    <header className="sticky top-0 z-30 bg-[#FDFBF7]/90 backdrop-blur-md border-b border-[#E8E0D4]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 min-w-0 group">
          <div className="w-9 h-9 rounded-2xl bg-[#E3EFE6] border border-[#C6DEC9] flex items-center justify-center shrink-0 group-hover:bg-[#D5E6D9] group-hover:rotate-6 transition">
            <Scale className="w-4 h-4 text-[#4A7C59]" />
          </div>
          <div className="min-w-0">
            <span className="font-editorial text-lg font-semibold text-[#2B2826] block leading-none">
              EquiBalance
            </span>
            <span className="hidden md:block text-[11px] text-[#6E675F] truncate mt-1">
              Automated Balance Computation and Expense Allocation System
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold text-[#6E675F] hover:bg-[#F5EFE6] hover:text-[#2B2826] transition"
          >
            <Home className="w-4 h-4" />
            <span className="hidden sm:inline">Home</span>
          </Link>

          <Link
            to="/spaces"
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition ${
              isSpacesActive
                ? 'bg-[#E3EFE6] text-[#244630]'
                : 'text-[#6E675F] hover:bg-[#F5EFE6] hover:text-[#2B2826]'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Spaces</span>
          </Link>

          <div className="h-5 w-px bg-[#E8E0D4] mx-0.5" />

          <div className="flex items-center gap-2 rounded-full bg-[#F5EFE6] border border-[#E8E0D4] pl-1.5 pr-3 py-1">
            <div className="w-7 h-7 rounded-full bg-[#EFEBF6] text-[#564675] font-bold text-xs flex items-center justify-center">
              {getInitials(user?.fullName || user?.email)}
            </div>
            <span className="hidden sm:inline text-xs font-semibold text-[#2B2826] max-w-[130px] truncate">
              {user?.fullName || user?.email}
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E0D4] bg-[#FDFBF7] hover:bg-[#F9E7E1] hover:border-[#EBC5B8] hover:text-[#8F3E26] text-[#6E675F] px-3 py-2 text-xs font-semibold transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
