import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowLeft, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import EquiBalanceLogo from '../components/EquiBalanceLogo';

const BEACH_BG =
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80';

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
          Create your account
        </h1>
        <p className="text-sm text-[#4D5F66] leading-relaxed mb-6">
          Keep group trips, shared flats, and everyday expenses clear from day one.
        </p>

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
              htmlFor="register-name"
              className="block text-xs font-bold uppercase tracking-wider text-[#394B52] mb-1.5"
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
              className="w-full rounded-2xl bg-[#F5EFE4]/70 border border-[#DFD5C3] px-4 py-3 text-sm text-[#1E2D35] placeholder:text-[#8A979C] focus:outline-none focus:border-[#1D6872] focus:ring-2 focus:ring-[#1D6872]/20 transition"
            />
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="block text-xs font-bold uppercase tracking-wider text-[#394B52] mb-1.5"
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
              className="w-full rounded-2xl bg-[#F5EFE4]/70 border border-[#DFD5C3] px-4 py-3 text-sm text-[#1E2D35] placeholder:text-[#8A979C] focus:outline-none focus:border-[#1D6872] focus:ring-2 focus:ring-[#1D6872]/20 transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="register-password"
                className="block text-xs font-bold uppercase tracking-wider text-[#394B52] mb-1.5"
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
                className="w-full rounded-2xl bg-[#F5EFE4]/70 border border-[#DFD5C3] px-4 py-3 text-sm text-[#1E2D35] placeholder:text-[#8A979C] focus:outline-none focus:border-[#1D6872] focus:ring-2 focus:ring-[#1D6872]/20 transition"
              />
            </div>

            <div>
              <label
                htmlFor="register-confirm"
                className="block text-xs font-bold uppercase tracking-wider text-[#394B52] mb-1.5"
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
                className="w-full rounded-2xl bg-[#F5EFE4]/70 border border-[#DFD5C3] px-4 py-3 text-sm text-[#1E2D35] placeholder:text-[#8A979C] focus:outline-none focus:border-[#1D6872] focus:ring-2 focus:ring-[#1D6872]/20 transition"
              />
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={submitting}
            className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#1D6872] hover:bg-[#155058] disabled:opacity-60 text-[#FDFBF7] font-semibold text-sm py-3.5 px-5 shadow-md transition cursor-pointer disabled:cursor-not-allowed"
          >
            <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </form>

        <div className="mt-7 pt-5 border-t border-[#E6DEC8] flex items-center justify-between text-sm">
          <span className="text-[#4D5F66]">Already have an account?</span>
          <Link
            to="/login"
            className="font-semibold text-[#1D6872] hover:text-[#155058] underline underline-offset-4"
          >
            Sign in
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
