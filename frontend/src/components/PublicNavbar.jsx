import { Link, useLocation } from 'react-router-dom';
import CoastalBrandLogo from './CoastalBrandLogo';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/features', label: 'Features' },
  { to: '/about', label: 'About' },
  { to: '/faq', label: 'FAQ' },
];

export default function PublicNavbar() {
  const { pathname } = useLocation();

  return (
    <header className="sticky top-0 z-30 px-4 sm:px-8 pt-4">
      <div className="max-w-6xl mx-auto rounded-full bg-[#FFFCF5]/90 backdrop-blur-md border border-[#285B66]/15 shadow-sm px-4 sm:px-7 py-2.5 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0">
          <CoastalBrandLogo />
        </Link>

        <nav className="hidden md:flex items-center gap-7 font-label text-sm font-semibold text-[#285B66]">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`transition ${
                  active
                    ? 'text-[#285B66] underline decoration-[#E68A77] decoration-2 underline-offset-4'
                    : 'hover:text-[#194048]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            to="/login"
            className="rounded-full bg-[#F4E8D3] hover:bg-[#ebd9ba] text-[#285B66] font-label text-xs sm:text-sm font-bold px-4 py-2 transition"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="rounded-full bg-[#285B66] hover:bg-[#1d454e] text-[#FFFCF5] font-label text-xs sm:text-sm font-bold px-4 py-2 shadow-xs transition"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </header>
  );
}
