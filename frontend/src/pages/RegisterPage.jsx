import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Mail, Lock, ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import CoastalBrandLogo from '../components/CoastalBrandLogo';
import { StickerPicker } from '../components/AvatarSticker';
import { useEquiBalance } from '../context/EquiBalanceContext';

const BEACH_AUTH_IMG =
  'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=85';

export default function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { register } = useEquiBalance();

  const redirectTo = location.state?.redirectTo || '/dashboard';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatarSticker, setAvatarSticker] = useState('wave');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !trimmedEmail || !password || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await register({
        fullName: trimmedName,
        email: trimmedEmail,
        password,
        avatarSticker,
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err?.message || 'Unable to create your account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen goa-page-bg flex items-center justify-center p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-5xl rounded-[32px] overflow-hidden bg-[#FFFCF5] border-4 border-[#FFFCF5] shadow-[0_24px_60px_-20px_rgba(40,91,102,0.3)] grid grid-cols-1 lg:grid-cols-12"
      >
        {/* Left Side: Tropical Goa Beach Visual */}
        <div className="relative hidden lg:flex lg:col-span-6 flex-col justify-between p-10 min-h-[600px]">
          <img
            src={BEACH_AUTH_IMG}
            alt="Sunny Goa coastal palms"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(40,91,102,0.16) 0%, rgba(40,91,102,0.08) 50%, rgba(25,56,64,0.58) 100%)',
            }}
          />

          <div className="relative z-10">
            <Link
              to="/"
              className="inline-block bg-[#FFFCF5]/90 backdrop-blur-xs rounded-2xl px-3.5 py-2 shadow-xs"
            >
              <CoastalBrandLogo />
            </Link>
          </div>

          <div className="relative z-10">
            <div className="inline-block rotate-1 rounded-2xl bg-[#F8E9A9]/95 border-2 border-[#C89B6E] px-5 py-3 shadow-md">
              <p className="font-heading italic text-2xl font-bold text-[#4A2E14] leading-snug">
                Plan Better.
                <br />
                Travel Happier.
              </p>
            </div>
            <p className="mt-4 text-sm font-medium text-[#FFFCF5]/95 max-w-xs drop-shadow-xs">
              Create your free EquiBalance account and start tracking your Goa trips and group expenses effortlessly.
            </p>
          </div>
        </div>

        {/* Right Side: Registration Form */}
        <div className="lg:col-span-6 p-7 sm:p-11 flex flex-col justify-center bg-[#FFFCF5]">
          <div className="flex items-center justify-between gap-2 mb-5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F4E8D3] hover:bg-[#ebd8b7] text-[#285B66] font-label text-xs font-bold px-3.5 py-1.5 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <Link to="/" className="lg:hidden">
              <CoastalBrandLogo />
            </Link>
          </div>

          <div className="flex flex-col items-center text-center mb-5">
            <div className="inline-flex rounded-2xl bg-[#F4E8D3]/70 p-1 w-full max-w-[260px] mb-5">
              <Link
                to="/login"
                state={{ redirectTo }}
                className="flex-1 text-center rounded-xl py-2 font-label text-xs font-bold text-[#285B66] hover:bg-[#FFFCF5]/60 transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                state={{ redirectTo }}
                className="flex-1 text-center rounded-xl py-2 font-label text-xs font-bold bg-[#285B66] text-[#FFFCF5] shadow-xs"
              >
                Sign Up
              </Link>
            </div>

            <h1 className="font-heading text-3xl font-bold text-[#285B66]">
              Create Account
            </h1>
            <p className="text-sm text-[#285B66]/70 mt-1">
              {location.state?.redirectTo
                ? 'Sign up to continue to the feature you selected.'
                : 'Join EquiBalance and split every bill stress-free.'}
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-2xl bg-[#F3A99A]/30 border border-[#E07A67]/50 px-4 py-3 text-xs font-semibold text-[#8A3222]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block font-label text-xs font-bold text-[#285B66] mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#285B66]/55 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Renuka Agarkar"
                  className="w-full rounded-2xl bg-white border border-[#285B66]/18 pl-10 pr-4 py-2.5 text-sm text-[#285B66] outline-none focus:border-[#285B66] focus:ring-2 focus:ring-[#8CCED5]/40 transition"
                />
              </div>
            </div>

            <div>
              <label className="block font-label text-xs font-bold text-[#285B66] mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#285B66]/55 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-2xl bg-white border border-[#285B66]/18 pl-10 pr-4 py-2.5 text-sm text-[#285B66] outline-none focus:border-[#285B66] focus:ring-2 focus:ring-[#8CCED5]/40 transition"
                />
              </div>
            </div>

            <div>
              <label className="block font-label text-xs font-bold text-[#285B66] mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#285B66]/55 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-2xl bg-white border border-[#285B66]/18 pl-10 pr-4 py-2.5 text-sm text-[#285B66] outline-none focus:border-[#285B66] focus:ring-2 focus:ring-[#8CCED5]/40 transition"
                />
              </div>
            </div>

            <div>
              <label className="block font-label text-xs font-bold text-[#285B66] mb-1">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#285B66]/55 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full rounded-2xl bg-white border border-[#285B66]/18 pl-10 pr-4 py-2.5 text-sm text-[#285B66] outline-none focus:border-[#285B66] focus:ring-2 focus:ring-[#8CCED5]/40 transition"
                />
              </div>
            </div>

            <div>
              <label className="block font-label text-xs font-bold text-[#285B66] mb-1.5">
                Choose Your Profile Sticker
              </label>
              <StickerPicker value={avatarSticker} onChange={setAvatarSticker} />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#285B66] hover:bg-[#1d454e] disabled:opacity-70 text-[#FFFCF5] font-label text-sm font-bold py-3.5 shadow-sm transition cursor-pointer mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-xs text-[#285B66]/75 mt-5">
            Already have an account?{' '}
            <Link
              to="/login"
              state={{ redirectTo }}
              className="font-bold text-[#285B66] hover:underline"
            >
              Login
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
