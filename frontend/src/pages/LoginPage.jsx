import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Sparkles, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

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
    <div className="min-h-screen bg-[#FDFBF7] text-[#2B2826] flex items-center justify-center px-4 py-10 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#E3EFE6]/70 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#F9E7E1]/70 blur-3xl" />

      <div className="relative z-10 w-full max-w-md rounded-3xl bg-[#F5EFE6]/85 border border-[#E8E0D4] p-7 sm:p-9 shadow-[0_12px_36px_-18px_rgba(43,40,38,0.16)]">
        <div className="flex items-center justify-between gap-2 mb-5">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#E3EFE6] hover:bg-[#D5E6D9] px-3.5 py-1 text-xs font-semibold text-[#2E543A] transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#4A7C59]" />
            <span>EquiBalance</span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#6E675F] hover:text-[#2B2826] transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>

        <h1 className="font-editorial text-3xl sm:text-[34px] leading-tight text-[#2B2826] mb-2">
          Welcome back
        </h1>
        <p className="text-sm text-[#6E675F] leading-relaxed mb-6">
          Sign in to check shared trip tabs, room split notes, and calm settlements.
        </p>

        {registeredBanner && !errorMsg && (
          <div className="mb-5 rounded-2xl bg-[#E3EFE6] border border-[#C3DBC9] px-4 py-3 text-sm text-[#244630]">
            Your account is ready. Sign in below to open your spaces.
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-2xl bg-[#F9E7E1] border border-[#EBC5B8] px-4 py-3 text-sm text-[#8F3E26]"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#C86D51]" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-semibold uppercase tracking-wider text-[#5A534B] mb-1.5"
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
              className="w-full rounded-2xl bg-[#FDFBF7] border border-[#DFD6C7] px-4 py-3 text-sm text-[#2B2826] placeholder:text-[#9C948A] focus:outline-none focus:border-[#4A7C59] focus:ring-2 focus:ring-[#4A7C59]/20 transition"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold uppercase tracking-wider text-[#5A534B] mb-1.5"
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
              className="w-full rounded-2xl bg-[#FDFBF7] border border-[#DFD6C7] px-4 py-3 text-sm text-[#2B2826] placeholder:text-[#9C948A] focus:outline-none focus:border-[#4A7C59] focus:ring-2 focus:ring-[#4A7C59]/20 transition"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#4A7C59] hover:bg-[#3D684A] disabled:opacity-60 text-[#FDFBF7] font-semibold text-sm py-3.5 px-5 shadow-sm transition cursor-pointer disabled:cursor-not-allowed"
          >
            <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-7 pt-5 border-t border-[#E8E0D4] flex items-center justify-between text-sm">
          <span className="text-[#6E675F]">New to EquiBalance?</span>
          <Link
            to="/register"
            className="font-semibold text-[#7D6B9E] hover:text-[#5F4F7D] underline underline-offset-4"
          >
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}
