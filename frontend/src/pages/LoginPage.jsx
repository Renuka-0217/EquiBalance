import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowLeft, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import EquiBalanceLogo from '../components/EquiBalanceLogo';

const BEACH_BG =
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || '/spaces';
  const registeredBanner = location.state?.registered === true;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !password) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const serverMessage =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response.data : null) ||
        'Could not sign you in. Please check your email and password.';
      setErrorMsg(serverMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 py-10 overflow-hidden text-[#1E2D35]">
      <img
        src={BEACH_BG}
        alt="Sunny turquoise beach"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(135deg, rgba(221,242,248,0.88) 0%, rgba(253,251,247,0.78) 50%, rgba(203,234,242,0.88) 100%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md rounded-[32px] bg-[#FDFBF7]/92 backdrop-blur-md border-2 border-[#FDFBF7] p-7 sm:p-9 shadow-[0_24px_60px_-20px_rgba(24,66,78,0.3)]"
      >
        <div className="flex items-center justify-between gap-2 mb-6">
          <Link to="/">
            <EquiBalanceLogo size="sm" />
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1 rounded-full bg-[#F5EFE4] hover:bg-[#EAE1D0] px-3 py-1.5 text-xs font-semibold text-[#394B52] transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
        </div>

        <h1 className="font-editorial text-3xl sm:text-[34px] leading-tight text-[#162C35] mb-1.5">
          Welcome back
        </h1>
        <p className="text-sm text-[#4D5F66] leading-relaxed mb-6">
          Sign in to check your trips, shared expenses, and calm settlements.
        </p>

        {registeredBanner && !errorMsg && (
          <div className="mb-5 rounded-2xl bg-[#E2F2EB] border border-[#C2E2D4] px-4 py-3 text-sm text-[#24664E]">
            Your account is ready. Sign in below to open your dashboard.
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-2xl bg-[#FDE6DF] border border-[#EABFB2] px-4 py-3 text-sm text-[#9A3E2B]"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#D86A53]" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-bold uppercase tracking-wider text-[#394B52] mb-1.5"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-2xl bg-[#F5EFE4]/70 border border-[#DFD5C3] px-4 py-3 text-sm text-[#1E2D35] placeholder:text-[#8A979C] focus:outline-none focus:border-[#1D6872] focus:ring-2 focus:ring-[#1D6872]/20 transition"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-bold uppercase tracking-wider text-[#394B52] mb-1.5"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-2xl bg-[#F5EFE4]/70 border border-[#DFD5C3] px-4 py-3 text-sm text-[#1E2D35] placeholder:text-[#8A979C] focus:outline-none focus:border-[#1D6872] focus:ring-2 focus:ring-[#1D6872]/20 transition"
            />
          </div>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={submitting}
            className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#1D6872] hover:bg-[#155058] disabled:opacity-60 text-[#FDFBF7] font-semibold text-sm py-3.5 px-5 shadow-md transition cursor-pointer disabled:cursor-not-allowed"
          >
            <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </form>

        <div className="mt-7 pt-5 border-t border-[#E6DEC8] flex items-center justify-between text-sm">
          <span className="text-[#4D5F66]">New to EquiBalance?</span>
          <Link
            to="/register"
            className="font-semibold text-[#EE6C54] hover:text-[#D5553E] underline underline-offset-4"
          >
            Create an account
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
