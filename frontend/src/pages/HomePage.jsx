import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Play,
  Users,
  Receipt,
  Scale,
  TrendingUp,
  Bell,
  Sparkles,
  Waves,
  CheckCircle2,
  ChevronDown,
  X,
} from 'lucide-react';
import EquiBalanceLogo from '../components/EquiBalanceLogo';
import { useAuth } from '../context/AuthContext';

const HERO_BEACH_IMG =
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=85';

const POLAROID_FRIENDS_IMG =
  'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=80';

const FEATURE_TABS = [
  {
    id: 'groups',
    label: 'Create Groups',
    icon: Users,
    bg: 'bg-[#FDE6DF]',
    iconColor: 'text-[#D86A53]',
    summary: 'Spin up spaces for Goa trips, roommates, or college squads and invite members cleanly.',
  },
  {
    id: 'expenses',
    label: 'Add Expenses',
    icon: Receipt,
    bg: 'bg-[#E2F2EB]',
    iconColor: 'text-[#2D7A5E]',
    summary: 'Log beach shacks, cabs, stays, and groceries with equal, exact, or percentage splits.',
  },
  {
    id: 'settlement',
    label: 'Smart Settlement',
    icon: Scale,
    bg: 'bg-[#EFEAF8]',
    iconColor: 'text-[#6A5694]',
    summary: 'Minimize back-and-forth payments so everyone settles up in the fewest transfers possible.',
  },
  {
    id: 'balances',
    label: 'Track Balances',
    icon: TrendingUp,
    bg: 'bg-[#FFF0D4]',
    iconColor: 'text-[#C88724]',
    summary: 'See live Total Spent, You Owe, and Others Owe You cards updated after every entry.',
  },
  {
    id: 'reminders',
    label: 'Get Reminders',
    icon: Bell,
    bg: 'bg-[#FDE4E4]',
    iconColor: 'text-[#D45555]',
    summary: 'Keep group tabs friendly and clear so no one has to chase awkward reminders.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'How does EquiBalance calculate who owes whom?',
    a: 'Every expense and settlement feeds directly into your space balances, computing exact net positions and minimal settlement transfers automatically.',
  },
  {
    q: 'Can I split bills unevenly for trips and roommates?',
    a: 'Yes! Inside any space, you can split equally across selected members, enter exact rupee shares, or divide by custom percentages.',
  },
  {
    q: 'Is EquiBalance built for both trips and everyday groups?',
    a: 'Absolutely—use it for beach holidays, mountain road trips, shared apartments, or friend circles.',
  },
];

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const [selectedFeature, setSelectedFeature] = useState(FEATURE_TABS[2]);
  const [demoOpen, setDemoOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="min-h-screen relative overflow-x-hidden text-[#1E2D35]">
      {/* Top Coastal Navigation Bar */}
      <header className="sticky top-0 z-40 px-4 sm:px-6 pt-3">
        <div className="max-w-6xl mx-auto rounded-full bg-[#FDFBF7]/90 backdrop-blur-md border border-[#E6DEC8] shadow-[0_10px_30px_-18px_rgba(30,45,53,0.28)] px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="shrink-0">
            <EquiBalanceLogo size="sm" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#394B52]">
            <a href="#home-hero" className="text-[#1F6E78] border-b-2 border-[#1F6E78] pb-0.5">
              Home
            </a>
            <a href="#features" className="hover:text-[#1F6E78] transition">
              Features
            </a>
            <a href="#about" className="hover:text-[#1F6E78] transition">
              About
            </a>
            <a href="#faq" className="hover:text-[#1F6E78] transition">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {isAuthenticated ? (
              <Link
                to="/spaces"
                className="inline-flex items-center gap-2 rounded-full bg-[#1F6E78] hover:bg-[#17565E] text-[#FDFBF7] text-xs sm:text-sm font-semibold px-4 py-2.5 shadow-sm transition"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full bg-[#F5EFE4] hover:bg-[#EAE1D0] border border-[#DFD5C3] text-[#1E2D35] text-xs sm:text-sm font-semibold px-4 py-2 transition"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1D6872] hover:bg-[#16525A] text-[#FDFBF7] text-xs sm:text-sm font-semibold px-4 py-2 shadow-sm transition"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Beach Hero Showcase Card */}
      <section id="home-hero" className="max-w-6xl mx-auto px-4 sm:px-6 pt-7 pb-14">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-[34px] overflow-hidden border-[5px] border-[#FDFBF7] shadow-[0_24px_65px_-20px_rgba(24,66,78,0.35)] min-h-[540px] sm:min-h-[580px] flex items-center"
        >
          {/* Sunlit Tropical Beach Backdrop */}
          <img
            src={HERO_BEACH_IMG}
            alt="Sunny turquoise beach waves and golden sand"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(95deg, rgba(253,251,247,0.94) 0%, rgba(253,251,247,0.82) 46%, rgba(253,251,247,0.18) 100%)',
            }}
          />

          {/* Hero Left Typography & CTAs */}
          <div className="relative z-10 w-full lg:w-[56%] p-7 sm:p-12">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="mb-5 inline-flex items-center justify-center rounded-2xl bg-white/95 border border-[#E6DEC8] px-4 py-2.5 shadow-sm"
            >
              <img
                src="/EquiBalance-full-logo.png"
                alt="EquiBalance — Plan • Split • Settle • Enjoy"
                className="h-20 sm:h-24 md:h-28 w-auto object-contain"
              />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="font-editorial text-4xl sm:text-6xl font-extrabold tracking-tight text-[#162C35] leading-[1.06]"
            >
              Plan together.
              <span className="block font-script text-5xl sm:text-7xl font-bold text-[#EE6C54] mt-1 underline decoration-[#EE6C54]/45 decoration-4 underline-offset-4">
                Split effortlessly.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2 }}
              className="mt-4 text-base sm:text-lg font-medium text-[#2E424A] max-w-md leading-relaxed"
            >
              Your trip, everyone&apos;s expenses, all sorted.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.3 }}
              className="mt-7 flex flex-wrap items-center gap-3.5"
            >
              <Link
                to={isAuthenticated ? '/spaces' : '/register'}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#1D6872] hover:bg-[#155058] text-[#FDFBF7] font-semibold text-sm sm:text-base px-6 py-3.5 shadow-md transition"
              >
                <span>Start a Group</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={() => setDemoOpen(true)}
                className="inline-flex items-center gap-2.5 rounded-2xl bg-[#FDFBF7]/90 hover:bg-[#FDFBF7] border border-[#D8CEBC] text-[#1E2D35] font-semibold text-sm sm:text-base px-5 py-3.5 shadow-xs transition cursor-pointer"
              >
                <span className="w-7 h-7 rounded-full bg-[#E3EFE6] text-[#2D7A5E] flex items-center justify-center">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </span>
                <span>Watch Demo</span>
              </button>
            </motion.div>
          </div>

          {/* Hero Right Wooden Signposts & Polaroid Friends Card */}
          <div className="hidden lg:flex flex-col items-end justify-between self-stretch w-[44%] p-8 relative z-10">
            {/* Wooden Signpost Stack */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="bg-[#FDFBF7]/92 backdrop-blur-xs rounded-2xl border-2 border-[#C89B6E] px-4 py-3 shadow-md space-y-1.5"
            >
              <div className="rounded-lg bg-[#E7C697] px-3 py-1 text-xs font-bold text-[#4A2E14]">
                Good Trips
              </div>
              <div className="rounded-lg bg-[#D8B07C] px-3 py-1 text-xs font-bold text-[#4A2E14]">
                Better Company
              </div>
              <div className="rounded-lg bg-[#C99B63] px-3 py-1 text-xs font-bold text-[#3B230E]">
                Balanced Expenses ♥
              </div>
            </motion.div>

            {/* Tilted Coastal Polaroid */}
            <motion.div
              animate={{ y: [0, 7, 0], rotate: [-3, -1.5, -3] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="bg-[#FDFBF7] p-2.5 pb-6 rounded-xl shadow-xl border border-[#E6DEC8] w-60"
            >
              <img
                src={POLAROID_FRIENDS_IMG}
                alt="Friends cheering together on a sunny trip"
                className="w-full h-36 object-cover rounded-lg"
              />
              <p className="font-script text-center text-lg text-[#2E424A] mt-2">
                Sun, sand & zero split stress!
              </p>
            </motion.div>
          </div>

          {/* Animated Ocean Wave Bottom Edge */}
          <svg
            viewBox="0 0 1440 90"
            className="pointer-events-none absolute bottom-0 left-0 w-[108%] h-14 sm:h-20 animate-wave-drift"
            preserveAspectRatio="none"
          >
            <path
              d="M0,45 C240,85 480,5 720,45 C960,85 1200,10 1440,45 L1440,90 L0,90 Z"
              fill="#97D6E3"
              fillOpacity="0.82"
            />
            <path
              d="M0,60 C320,25 640,90 960,55 C1200,30 1340,70 1440,60 L1440,90 L0,90 Z"
              fill="#FDFBF7"
            />
          </svg>
        </motion.div>

        {/* Handwritten Note Strip Below Hero */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <motion.div
            whileHover={{ rotate: 0, scale: 1.02 }}
            className="-rotate-2 rounded-xl bg-[#FFF6DF] border border-[#E7D4A8] px-5 py-3 shadow-sm"
          >
            <p className="font-script text-2xl sm:text-3xl font-bold text-[#263840] leading-none">
              A Trip Companion, Not Just an Expense Tracker ♥
            </p>
          </motion.div>

          <Link
            to={isAuthenticated ? '/spaces' : '/login'}
            className="inline-flex items-center gap-2 rounded-full bg-[#FDFBF7] hover:bg-[#F5EFE4] border border-[#DFD5C3] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#1E2D35] shadow-2xs transition"
          >
            <Sparkles className="w-4 h-4 text-[#EE6C54]" />
            <span>Ready for your next adventure? Open EquiBalance</span>
          </Link>
        </div>
      </section>

      {/* Explore Our Features Strip */}
      <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="inline-block -rotate-1 rounded-xl bg-[#FFF6DF] border border-[#E7D4A8] px-4 py-1.5 shadow-2xs">
            <h2 className="font-script text-2xl sm:text-3xl font-bold text-[#1E2D35]">
              Explore Our Features
            </h2>
          </div>
          <span className="font-script text-xl sm:text-2xl text-[#394B52]">
            Tap any feature card to preview ↷
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {FEATURE_TABS.map((item) => {
            const Icon = item.icon;
            const active = selectedFeature.id === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedFeature(item)}
                className={`rounded-3xl p-4 text-center border transition cursor-pointer flex flex-col items-center justify-center gap-2.5 ${
                  active
                    ? 'bg-[#FDFBF7] border-[#1D6872] shadow-md ring-2 ring-[#1D6872]/20'
                    : 'bg-[#FDFBF7]/85 border-[#E6DEC8] hover:bg-[#FDFBF7] shadow-xs'
                }`}
              >
                <div className={`w-12 h-12 rounded-2xl ${item.bg} flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 ${item.iconColor}`} />
                </div>
                <span className="text-xs sm:text-sm font-bold text-[#1E2D35]">{item.label}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Active Feature Detail Banner */}
        <motion.div
          key={selectedFeature.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-5 rounded-3xl bg-[#FDFBF7]/95 border border-[#E6DEC8] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
        >
          <div className="flex items-start sm:items-center gap-3.5">
            <div className={`w-11 h-11 rounded-2xl ${selectedFeature.bg} flex items-center justify-center shrink-0`}>
              <selectedFeature.icon className={`w-5 h-5 ${selectedFeature.iconColor}`} />
            </div>
            <div>
              <h3 className="font-editorial text-xl text-[#1E2D35]">{selectedFeature.label}</h3>
              <p className="text-sm text-[#4D5F66] mt-0.5">{selectedFeature.summary}</p>
            </div>
          </div>

          <Link
            to={isAuthenticated ? '/spaces' : '/register'}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-[#1D6872] hover:bg-[#155058] text-[#FDFBF7] text-xs sm:text-sm font-semibold px-4 py-2.5 shrink-0 transition"
          >
            <span>Try in EquiBalance</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </section>

      {/* About & Coastal Craft Section */}
      <section id="about" className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="rounded-[32px] bg-[#FDFBF7]/90 border border-[#E6DEC8] p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-xs">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E2F2EB] text-[#24664E] text-xs font-bold px-3.5 py-1">
              <Waves className="w-3.5 h-3.5" />
              <span>Why EquiBalance</span>
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#1E2D35]">
              Built for sunny getaways, shared apartments & everyday group plans
            </h2>
            <p className="text-sm sm:text-base text-[#4D5F66] leading-relaxed">
              EquiBalance combines automated expense allocation with clean net balance computation
              and minimal settlement suggestions—wrapped in a calm, warm coastal palette with smooth
              motion.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-xs sm:text-sm font-semibold text-[#263840]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2D7A5E] shrink-0" />
                <span>Equal, Exact & Percentage splits</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2D7A5E] shrink-0" />
                <span>Automated creditor & debtor math</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2D7A5E] shrink-0" />
                <span>One-click settlement recording</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2D7A5E] shrink-0" />
                <span>Ocean-wave pastel visual polish</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl overflow-hidden border-4 border-[#F5EFE4] shadow-md animate-float-slow">
              <img
                src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80"
                alt="Scenic water and sunlit hills"
                className="w-full h-60 object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Quick FAQ Section */}
      <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-16">
        <h2 className="font-editorial text-2xl sm:text-3xl text-[#1E2D35] text-center mb-6">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl bg-[#FDFBF7]/95 border border-[#E6DEC8] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm sm:text-base text-[#1E2D35] cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#5C6E76] transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-[#4D5F66] leading-relaxed border-t border-[#F2ECE0] pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Wave Footer */}
      <footer className="bg-[#FDFBF7]/95 border-t border-[#E6DEC8] py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <EquiBalanceLogo size="sm" />
          <p className="font-script text-2xl text-[#263840]">
            Good Trips. Better Balance. ♥
          </p>
          <div className="flex items-center gap-4 text-xs sm:text-sm font-semibold text-[#394B52]">
            <Link to="/spaces" className="hover:text-[#1D6872]">
              Spaces
            </Link>
            <Link to="/login" className="hover:text-[#1D6872]">
              Login
            </Link>
            <Link to="/register" className="text-[#1D6872] hover:underline">
              Get Started
            </Link>
          </div>
        </div>
      </footer>

      {/* Interactive Demo Modal */}
      {demoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#162C35]/45 backdrop-blur-xs px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="max-w-lg w-full rounded-3xl bg-[#FDFBF7] border border-[#E6DEC8] p-6 sm:p-7 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-editorial text-2xl text-[#1E2D35]">
                How EquiBalance Works
              </h3>
              <button
                type="button"
                onClick={() => setDemoOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F5EFE4] flex items-center justify-center text-[#4D5F66] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#4D5F66] leading-relaxed mb-4">
              1. Create a trip or group space (like <strong>Goa Trip</strong> or <strong>Roomies</strong>).
              <br />
              2. Add expenses with Equal, Exact, or Percentage splits.
              <br />
              3. Open <strong>Smart Settlement</strong> to see net balances and settle up cleanly.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDemoOpen(false)}
                className="rounded-xl border border-[#DFD5C3] px-4 py-2 text-xs font-semibold text-[#4D5F66] cursor-pointer"
              >
                Close
              </button>
              <Link
                to={isAuthenticated ? '/spaces' : '/register'}
                className="rounded-xl bg-[#1D6872] text-[#FDFBF7] px-4 py-2 text-xs font-semibold"
              >
                Start Now
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
