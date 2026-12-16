import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  Sun,
  Compass,
  Scale,
  Receipt,
  Handshake,
  MapPin,
  CheckCircle2,
  Palmtree,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DESTINATIONS = [
  {
    title: 'Sunlit Goa Beachfront Villa',
    location: 'Morjim, Goa',
    tag: '4 Friends · 12 Expenses',
    total: '₹48,600',
    settledStatus: '3 transfers simplified to 1',
    accentBg: 'bg-[#E3EFE6]',
    accentText: 'text-[#244630]',
    image:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Misty Pine Cabin Escape',
    location: 'Manali, Himachal',
    tag: '6 Friends · Percentage Split',
    total: '₹72,400',
    settledStatus: 'Automated net balances ready',
    accentBg: 'bg-[#EFEBF6]',
    accentText: 'text-[#564675]',
    image:
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Pastel Courtyard & Café Hopping',
    location: 'Jaipur, Rajasthan',
    tag: '3 Friends · Exact & Equal',
    total: '₹29,150',
    settledStatus: 'All settled in ₹0.00 balance',
    accentBg: 'bg-[#F9E7E1]',
    accentText: 'text-[#8F3E26]',
    image:
      'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Golden Hour Backwater Cruise',
    location: 'Alleppey, Kerala',
    tag: '5 Friends · Boat & Dining',
    total: '₹54,000',
    settledStatus: 'Zero spreadsheet friction',
    accentBg: 'bg-[#FBF1DC]',
    accentText: 'text-[#7A5416]',
    image:
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80',
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2B2826] overflow-x-hidden">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-[#FDFBF7]/85 backdrop-blur-md border-b border-[#E8E0D4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 min-w-0 group">
            <div className="w-9 h-9 rounded-2xl bg-[#E3EFE6] border border-[#C6DEC9] flex items-center justify-center shrink-0 group-hover:rotate-6 transition-transform">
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

          <nav className="flex items-center gap-2 sm:gap-3">
            <a
              href="#destinations"
              className="hidden sm:inline-block rounded-xl px-3 py-2 text-xs font-semibold text-[#6E675F] hover:text-[#2B2826] hover:bg-[#F5EFE6] transition"
            >
              Trip Stories
            </a>
            <a
              href="#how-it-works"
              className="hidden sm:inline-block rounded-xl px-3 py-2 text-xs font-semibold text-[#6E675F] hover:text-[#2B2826] hover:bg-[#F5EFE6] transition"
            >
              How It Works
            </a>

            {isAuthenticated ? (
              <Link
                to="/spaces"
                className="inline-flex items-center gap-1.5 rounded-2xl bg-[#4A7C59] hover:bg-[#3D684A] text-[#FDFBF7] px-4 py-2 text-xs sm:text-sm font-semibold shadow-xs transition"
              >
                <span>Open My Spaces</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#2B2826] hover:bg-[#F5EFE6] transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-[#4A7C59] hover:bg-[#3D684A] text-[#FDFBF7] px-4 py-2 text-xs sm:text-sm font-semibold shadow-xs transition"
                >
                  <span>Start Free</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Summery Pastel Beach Hero Section */}
      <section className="relative pt-10 pb-20 sm:pt-16 sm:pb-28 px-4 sm:px-6">
        {/* Soft Ambient Pastel Blobs */}
        <motion.div
          animate={{ y: [0, -16, 0], x: [0, 10, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-16 right-8 h-80 w-80 rounded-full bg-[#E3EFE6]/85 blur-3xl"
        />
        <motion.div
          animate={{ y: [0, 18, 0], x: [0, -12, 0] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute top-40 -left-16 h-80 w-80 rounded-full bg-[#F9E7E1]/80 blur-3xl"
        />
        <motion.div
          animate={{ scale: [1, 1.07, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute bottom-0 right-1/3 h-72 w-72 rounded-full bg-[#FBF1DC]/80 blur-3xl"
        />

        <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Copy */}
          <div className="lg:col-span-6 space-y-6">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0}
              className="inline-flex items-center gap-2 rounded-full bg-[#FBF1DC] border border-[#EAD4A5] px-4 py-1.5 text-xs font-semibold text-[#7A5416]"
            >
              <Sun className="w-3.5 h-3.5 text-[#D49A3A]" />
              <span>EquiBalance : Automated Balance Computation & Expense Allocation</span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.1}
              className="font-editorial text-4xl sm:text-5xl lg:text-[54px] leading-[1.1] text-[#2B2826]"
            >
              Sunlit trips & shared living,{' '}
              <span className="italic text-[#4A7C59]">settled effortlessly.</span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.2}
              className="text-base sm:text-lg text-[#6E675F] leading-relaxed max-w-xl"
            >
              From coastal beach villas to everyday apartment bills—allocate expenses equally, by
              exact rupee amount, or by percentage, and let EquiBalance compute the cleanest path
              to zero.
            </motion.p>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.3}
              className="flex flex-wrap items-center gap-3.5 pt-1"
            >
              <Link
                to={isAuthenticated ? '/spaces' : '/register'}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#4A7C59] hover:bg-[#3D684A] text-[#FDFBF7] font-semibold text-sm sm:text-base px-6 py-3.5 shadow-[0_12px_28px_-10px_rgba(74,124,89,0.5)] transition"
              >
                <span>{isAuthenticated ? 'Go to Your Spaces' : 'Create a Trip Space'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href="#destinations"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#F5EFE6] hover:bg-[#EDE4D6] border border-[#E8E0D4] text-[#2B2826] font-semibold text-sm sm:text-base px-5 py-3.5 transition"
              >
                <Compass className="w-4 h-4 text-[#7D6B9E]" />
                <span>Explore Trip Postcards</span>
              </a>
            </motion.div>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.4}
              className="pt-3 flex flex-wrap items-center gap-5 text-xs font-medium text-[#6E675F]"
            >
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#4A7C59]" />
                Equal, Exact & Percentage Splits
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#7D6B9E]" />
                Minimal-Transfer Settlement Graph
              </span>
            </motion.div>
          </div>

          {/* Right Artistic Beach Collage + Floating Live Split Cards */}
          <div className="lg:col-span-6 relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="relative rounded-[32px] overflow-hidden border-4 border-[#FDFBF7] shadow-[0_24px_60px_-20px_rgba(43,40,38,0.28)] bg-[#F5EFE6]"
            >
              <img
                src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=85"
                alt="Warm pastel turquoise beach waves and golden sand"
                className="w-full h-[380px] sm:h-[440px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2B2826]/45 via-transparent to-transparent" />

              <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 flex items-end justify-between text-[#FDFBF7]">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDFBF7]/20 backdrop-blur-md px-3 py-1 text-xs font-semibold mb-1.5">
                    <Palmtree className="w-3.5 h-3.5" />
                    <span>Varkala & Goa Summer Escape</span>
                  </span>
                  <p className="font-editorial text-xl sm:text-2xl">
                    Beachside Shack & Kayak Rentals
                  </p>
                </div>
                <span className="rounded-2xl bg-[#FDFBF7]/90 text-[#2B2826] px-3.5 py-1.5 text-xs font-bold shadow-sm">
                  ₹18,400 Split
                </span>
              </div>
            </motion.div>

            {/* Floating Pastel Card 1: Automated Net Balance */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:block absolute -top-6 -left-6 rounded-2xl bg-[#FDFBF7]/95 backdrop-blur-md border border-[#E8E0D4] p-4 shadow-lg max-w-[230px]"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#4A7C59]" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E675F]">
                  Automated Computation
                </span>
              </div>
              <p className="text-xs text-[#2B2826] font-medium">
                Aarav gets back <strong className="text-[#2E543A]">+₹4,250.00</strong>
              </p>
              <p className="text-[11px] text-[#6E675F] mt-0.5">
                4 group bills merged into 1 transfer
              </p>
            </motion.div>

            {/* Floating Pastel Card 2: One-Tap Settlement */}
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:flex items-center gap-3 absolute -bottom-6 -right-4 rounded-2xl bg-[#EFEBF6]/95 backdrop-blur-md border border-[#D4CBE6] px-4 py-3 shadow-lg"
            >
              <div className="w-9 h-9 rounded-xl bg-[#FDFBF7] flex items-center justify-center text-[#7D6B9E]">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#2B2826]">Riya → Kabir · ₹1,850</p>
                <p className="text-[11px] text-[#564675]">Recommended minimal transfer</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Curated Destination Postcards Section */}
      <section
        id="destinations"
        className="py-16 sm:py-24 px-4 sm:px-6 bg-[#F5EFE6]/65 border-y border-[#E8E0D4]"
      >
        <div className="max-w-6xl mx-auto">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12"
          >
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#7D6B9E]">
                Made for Every Journey
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#2B2826] mt-1">
                Postcards from Shared Adventures
              </h2>
            </div>
            <p className="text-sm text-[#6E675F] max-w-md">
              Whether it is a sandy coastline weekend or a mountain homestay, every space keeps
              contributions transparent and drama-free.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {DESTINATIONS.map((dest, idx) => (
              <motion.article
                key={dest.title}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                custom={idx * 0.1}
                whileHover={{ y: -8, transition: { duration: 0.25 } }}
                className="group rounded-3xl bg-[#FDFBF7] border border-[#E8E0D4] overflow-hidden shadow-[0_10px_30px_-18px_rgba(43,40,38,0.22)] flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-52 overflow-hidden bg-[#E8E0D4]">
                    <img
                      src={dest.image}
                      alt={dest.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span
                      className={`absolute top-3 left-3 rounded-full px-3 py-1 text-[11px] font-semibold backdrop-blur-xs ${dest.accentBg} ${dest.accentText}`}
                    >
                      {dest.tag}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center gap-1 text-xs text-[#6E675F] mb-1">
                      <MapPin className="w-3.5 h-3.5 text-[#C86D51]" />
                      <span>{dest.location}</span>
                    </div>
                    <h3 className="font-editorial text-xl text-[#2B2826] leading-snug">
                      {dest.title}
                    </h3>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-[#F0E9DD] flex items-center justify-between">
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-[#6E675F]">
                      Trip Pool
                    </span>
                    <span className="font-editorial text-lg text-[#2B2826]">{dest.total}</span>
                  </div>
                  <span className="text-[11px] font-semibold text-[#4A7C59] text-right max-w-[125px]">
                    {dest.settledStatus}
                  </span>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* How EquiBalance Works (Artistic Pastel Bento) */}
      <section id="how-it-works" className="py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="text-center max-w-2xl mx-auto mb-14"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3EFE6] px-3.5 py-1 text-xs font-semibold text-[#244630] mb-3">
              <Sparkles className="w-3.5 h-3.5 text-[#4A7C59]" />
              <span>Calm, Automated Precision</span>
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#2B2826]">
              Three steps from shared receipt to settled balance
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={0}
              className="rounded-3xl bg-[#E3EFE6]/65 border border-[#C6DEC9] p-7"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#FDFBF7] flex items-center justify-center text-[#4A7C59] mb-5 shadow-2xs">
                <Receipt className="w-5 h-5" />
              </div>
              <h3 className="font-editorial text-2xl text-[#2B2826] mb-2">
                1. Allocate Any Bill
              </h3>
              <p className="text-sm text-[#4F5851] leading-relaxed">
                Log flights, beach shacks, cabs, or groceries and split them equally, by exact
                rupee amounts, or by custom percentages.
              </p>
            </motion.div>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={0.12}
              className="rounded-3xl bg-[#EFEBF6]/75 border border-[#D4CBE6] p-7"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#FDFBF7] flex items-center justify-center text-[#7D6B9E] mb-5 shadow-2xs">
                <Scale className="w-5 h-5" />
              </div>
              <h3 className="font-editorial text-2xl text-[#2B2826] mb-2">
                2. Automated Net Balances
              </h3>
              <p className="text-sm text-[#575063] leading-relaxed">
                EquiBalance continuously computes every member&apos;s paid total, allocated share,
                and net creditor or debtor position in real time.
              </p>
            </motion.div>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={0.24}
              className="rounded-3xl bg-[#F9E7E1]/75 border border-[#EBC5B8] p-7"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#FDFBF7] flex items-center justify-center text-[#C86D51] mb-5 shadow-2xs">
                <Handshake className="w-5 h-5" />
              </div>
              <h3 className="font-editorial text-2xl text-[#2B2826] mb-2">
                3. Minimal-Transfer Settle
              </h3>
              <p className="text-sm text-[#664B42] leading-relaxed">
                Follow the recommended settlement plan to clear group tabs with the fewest
                possible transfers and keep a clean payment ledger.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Editorial Footer */}
      <footer className="border-t border-[#E8E0D4] bg-[#F5EFE6]/70 py-10 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6E675F]">
          <div>
            <span className="font-editorial text-base text-[#2B2826] block">
              EquiBalance : Automated Balance Computation and Expense Allocation System
            </span>
            <span className="mt-1 block">
              Crafted with warm pastel clarity for trips, roommates, and shared moments.
            </span>
          </div>

          <div className="flex items-center gap-4 font-semibold">
            <Link to="/spaces" className="hover:text-[#2B2826]">
              Shared Spaces
            </Link>
            <Link to="/login" className="hover:text-[#2B2826]">
              Sign In
            </Link>
            <Link to="/register" className="text-[#4A7C59] hover:text-[#3D684A]">
              Create Account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
