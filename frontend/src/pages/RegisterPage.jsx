import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Sun, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim() || !email.trim() || !password) {
      setErrorMsg('Please fill in your name, email address, and password.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Choose a password with at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Those two passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await register(fullName.trim(), email.trim(), password);
      if (data?.token) {
        navigate('/spaces', { replace: true });
      } else {
        navigate('/login', { replace: true, state: { registered: true } });
      }
    } catch (err) {
      const serverMessage =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response.data : null) ||
        'Could not create your account. That email may already be registered.';
      setErrorMsg(serverMessage);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2B2826] flex items-center justify-center px-4 py-10 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#EFEBF6]/80 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-[#FBF1DC]/80 blur-3xl" />

      <div className="relative z-10 w-full max-w-md rounded-3xl bg-[#F5EFE6]/85 border border-[#E8E0D4] p-7 sm:p-9 shadow-[0_12px_36px_-18px_rgba(43,40,38,0.16)]">
        <div className="flex items-center justify-between gap-2 mb-5">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#EFEBF6] hover:bg-[#E3DCF0] px-3.5 py-1 text-xs font-semibold text-[#564675] transition"
          >
            <Sun className="w-3.5 h-3.5 text-[#7D6B9E]" />
            <span>Start a Shared Space</span>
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
          Create your account
        </h1>
        <p className="text-sm text-[#6E675F] leading-relaxed mb-6">
          Keep group trips, shared flats, and everyday expenses clear from day one.
        </p>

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
              htmlFor="register-name"
              className="block text-xs font-semibold uppercase tracking-wider text-[#5A534B] mb-1.5"
            >
              Full Name
            </label>
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="w-full rounded-2xl bg-[#FDFBF7] border border-[#DFD6C7] px-4 py-3 text-sm text-[#2B2826] placeholder:text-[#9C948A] focus:outline-none focus:border-[#4A7C59] focus:ring-2 focus:ring-[#4A7C59]/20 transition"
            />
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="block text-xs font-semibold uppercase tracking-wider text-[#5A534B] mb-1.5"
            >
              Email Address
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-2xl bg-[#FDFBF7] border border-[#DFD6C7] px-4 py-3 text-sm text-[#2B2826] placeholder:text-[#9C948A] focus:outline-none focus:border-[#4A7C59] focus:ring-2 focus:ring-[#4A7C59]/20 transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="register-password"
                className="block text-xs font-semibold uppercase tracking-wider text-[#5A534B] mb-1.5"
              >
                Password
              </label>
              <input
                id="register-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 6 chars"
                className="w-full rounded-2xl bg-[#FDFBF7] border border-[#DFD6C7] px-4 py-3 text-sm text-[#2B2826] placeholder:text-[#9C948A] focus:outline-none focus:border-[#4A7C59] focus:ring-2 focus:ring-[#4A7C59]/20 transition"
              />
            </div>

            <div>
              <label
                htmlFor="register-confirm"
                className="block text-xs font-semibold uppercase tracking-wider text-[#5A534B] mb-1.5"
              >
                Confirm
              </label>
              <input
                id="register-confirm"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full rounded-2xl bg-[#FDFBF7] border border-[#DFD6C7] px-4 py-3 text-sm text-[#2B2826] placeholder:text-[#9C948A] focus:outline-none focus:border-[#4A7C59] focus:ring-2 focus:ring-[#4A7C59]/20 transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#4A7C59] hover:bg-[#3D684A] disabled:opacity-60 text-[#FDFBF7] font-semibold text-sm py-3.5 px-5 shadow-sm transition cursor-pointer disabled:cursor-not-allowed"
          >
            <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-7 pt-5 border-t border-[#E8E0D4] flex items-center justify-between text-sm">
          <span className="text-[#6E675F]">Already have an account?</span>
          <Link
            to="/login"
            className="font-semibold text-[#4A7C59] hover:text-[#375E43] underline underline-offset-4"
          >
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
