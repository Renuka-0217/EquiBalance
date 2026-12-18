import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  Receipt,
  Scale,
  Wallet,
  Handshake,
  History,
  ChevronDown,
  Menu,
  X,
  Play,
  Sparkles,
  Mail,
  MapPin,
  Users,
} from 'lucide-react';
import CoastalBrandLogo from '../components/CoastalBrandLogo';
import { useEquiBalance, formatINR } from '../context/EquiBalanceContext';

const HERO_BEACH_IMG =
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=85';

const ABOUT_COAST_IMG =
  'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=85';

const FEAT_GROUPS_IMG =
  'https://images.unsplash.com/photo-1539635278303-d4002c07eae3?auto=format&fit=crop&w=1000&q=80';
const FEAT_EXPENSES_IMG =
  'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1000&q=80';
const FEAT_SPLITTING_IMG =
  'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=1000&q=80';
const FEAT_BALANCES_IMG =
  'https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=1000&q=80';
const FEAT_SETTLEMENT_IMG =
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80';
const FEAT_HISTORY_IMG =
  'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=1000&q=80';

const AVATAR_RENUKA =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&q=80';
const AVATAR_RIYA =
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=240&q=80';
const AVATAR_DIYA =
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&q=80';
const AVATAR_MEERA =
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=240&q=80';

const SECTION_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'features', label: 'Features' },
  { id: 'about', label: 'About' },
  { id: 'faq', label: 'FAQ' },
];

const SAMPLE_PREVIEW_EXPENSES = [
  { name: 'Beach Shack Dinner', meta: 'Coastal Trip • Paid by Renuka', amount: 2400 },
  { name: 'Scooty & Cab Rides', meta: 'Equal split • 4 members', amount: 1400 },
  { name: 'Cottage Advance', meta: 'Smart Settlement ready', amount: 3200 },
];

const FEATURES = [
  {
    id: 'groups',
    title: 'Create Groups',
    desc: 'Create travel groups and invite friends.',
    icon: Compass,
    cardBg: 'bg-[#FFFCF5]',
    badgeBg: 'bg-[#B8DCCB]/50',
    accent: 'text-[#285B66]',
    targetRoute: '/groups',
    signature: false,
    photo: FEAT_GROUPS_IMG,
    guideSubtitle: 'From first trip idea to a shared squad space',
    steps: [
      { step: '01', title: 'Name Trip', detail: 'Add trip name & cover.' },
      { step: '02', title: 'Invite Squad', detail: 'Add friends by email.' },
      { step: '03', title: 'Sync Roles', detail: 'Share space access.' },
      { step: '04', title: 'Space Ready', detail: 'Start logging bills.' },
    ],
  },
  {
    id: 'expenses',
    title: 'Shared Expenses',
    desc: 'Record expenses and track who paid.',
    icon: Receipt,
    cardBg: 'bg-[#FFFCF5]',
    badgeBg: 'bg-[#8CCED5]/35',
    accent: 'text-[#285B66]',
    targetRoute: '/add-expense',
    signature: false,
    photo: FEAT_EXPENSES_IMG,
    guideSubtitle: 'See how real bills are shared across friends',
  },
  {
    id: 'splitting',
    title: 'Flexible Splitting',
    desc: 'Divide bills equally or enter custom shares.',
    icon: Scale,
    cardBg: 'bg-[#FFFCF5]',
    badgeBg: 'bg-[#F8E9A9]/75',
    accent: 'text-[#7A5816]',
    targetRoute: '/add-expense',
    signature: false,
    photo: FEAT_SPLITTING_IMG,
    guideSubtitle: 'Three people, different shares, zero awkward math',
  },
  {
    id: 'balances',
    title: 'Group Balances',
    desc: 'See who owes money and who should receive it.',
    icon: Wallet,
    cardBg: 'bg-[#FFFCF5]',
    badgeBg: 'bg-[#B8DCCB]/65',
    accent: 'text-[#24664E]',
    targetRoute: '/dashboard',
    signature: false,
    photo: FEAT_BALANCES_IMG,
    guideSubtitle: 'Grouped squads with net balances & how they even out',
  },
  {
    id: 'settlement',
    title: 'Smart Settlement',
    desc: 'Automatically calculate suggested payments to simplify settling group expenses.',
    icon: Handshake,
    cardBg: 'bg-[#FDE6DF]',
    badgeBg: 'bg-[#F3A99A]/65',
    accent: 'text-[#285B66]',
    targetRoute: '/settlement',
    signature: true,
    photo: FEAT_SETTLEMENT_IMG,
    guideSubtitle: 'Let EquiBalance handle the rest!',
  },
  {
    id: 'history',
    title: 'Expense History',
    desc: 'Keep a clear record of every group transaction.',
    icon: History,
    cardBg: 'bg-[#FFFCF5]',
    badgeBg: 'bg-[#8CCED5]/35',
    accent: 'text-[#285B66]',
    targetRoute: '/history',
    signature: false,
    photo: FEAT_HISTORY_IMG,
    guideSubtitle: 'Searchable timeline of every receipt & memory',
  },
];

const SHARED_EXPENSE_SAMPLES = [
  {
    id: 'exp-1',
    title: 'Sunset Shack Dinner',
    total: 2400,
    tag: 'Food',
    barColor: '#E07A67',
    payers: [
      { name: 'Renuka', avatar: AVATAR_RENUKA, share: '₹1,200 (Paid)' },
      { name: 'Riya', avatar: AVATAR_RIYA, share: '₹600' },
      { name: 'Diya', avatar: AVATAR_DIYA, share: '₹600' },
    ],
  },
  {
    id: 'exp-2',
    title: 'Scooty & Airport Cab',
    total: 1500,
    tag: 'Travel',
    barColor: '#8CCED5',
    payers: [
      { name: 'Diya', avatar: AVATAR_DIYA, share: '₹750 (Paid)' },
      { name: 'Meera', avatar: AVATAR_MEERA, share: '₹750' },
    ],
  },
  {
    id: 'exp-3',
    title: 'Beach Cottage Deposit',
    total: 4800,
    tag: 'Stay',
    barColor: '#285B66',
    payers: [
      { name: 'Riya', avatar: AVATAR_RIYA, share: '₹1,600 (Paid)' },
      { name: 'Renuka', avatar: AVATAR_RENUKA, share: '₹1,600' },
      { name: 'Meera', avatar: AVATAR_MEERA, share: '₹1,600' },
    ],
  },
];

const FLEXIBLE_SPLIT_MEMBERS = [
  {
    name: 'Renuka',
    role: 'Extra seafood & dessert',
    avatar: AVATAR_RENUKA,
    amount: 1450,
    percent: 48,
    color: 'bg-[#E07A67]',
  },
  {
    name: 'Riya',
    role: 'Main course + drinks',
    avatar: AVATAR_RIYA,
    amount: 950,
    percent: 32,
    color: 'bg-[#8CCED5]',
  },
  {
    name: 'Diya',
    role: 'Light starter only',
    avatar: AVATAR_DIYA,
    amount: 600,
    percent: 20,
    color: 'bg-[#B8DCCB]',
  },
];

const BALANCE_GROUPS = [
  {
    squad: 'Goa Beach Crew',
    netStatus: 'Balanced to ₹0',
    accent: 'border-[#B8DCCB] bg-[#E3F3EC]/45',
    members: [
      { name: 'Renuka', avatar: AVATAR_RENUKA, delta: '+₹1,250', positive: true },
      { name: 'Riya', avatar: AVATAR_RIYA, delta: '-₹650', positive: false },
      { name: 'Diya', avatar: AVATAR_DIYA, delta: '-₹600', positive: false },
    ],
  },
  {
    squad: 'Weekend Villa Squad',
    netStatus: '1 transfer left',
    accent: 'border-[#8CCED5]/60 bg-[#FFFCF5]',
    members: [
      { name: 'Meera', avatar: AVATAR_MEERA, delta: '+₹900', positive: true },
      { name: 'Renuka', avatar: AVATAR_RENUKA, delta: '-₹900', positive: false },
    ],
  },
];

const FAQ_ITEMS = [
  {
    q: 'What is EquiBalance?',
    a: 'EquiBalance is a group expense and travel-splitting platform designed to help friends, families, and roommates track shared bills and settle up cleanly.',
  },
  {
    q: 'How do I create an expense group?',
    a: 'Sign in to your account, open My Groups, and create a trip or shared space with a name, category, and description.',
  },
  {
    q: 'Can I add multiple members?',
    a: 'Yes. You can add and manage multiple members inside any group space so everyone participates accurately.',
  },
  {
    q: 'Can I split expenses unequally?',
    a: 'Yes. Every expense supports both equal splitting and custom share entry with validation so shares reconcile to the total amount.',
  },
  {
    q: 'How does Smart Settlement work?',
    a: 'Smart Settlement calculates each member’s net balance from paid expenses, shares, and settlements, then suggests simplified transfers to clear dues.',
  },
  {
    q: 'Can I see who owes whom?',
    a: 'Yes. Both the Group Details and Smart Settlement views clearly show payers, receivers, pending amounts, and completed settlements.',
  },
  {
    q: 'Can I view previous expenses?',
    a: 'Yes. Expense History keeps a chronological record with search and category filtering so you can review past bills anytime.',
  },
  {
    q: 'Is EquiBalance suitable for group trips?',
    a: 'Yes. It is built for multi-day coastal getaways, road trips, shared stays, and recurring group outings.',
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated, expenses } = useEquiBalance();

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageY = useTransform(scrollYProgress, [0, 1], ['0%', '16%']);
  const heroImageScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.1]);

  const [activeSection, setActiveSection] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [activeTryFeature, setActiveTryFeature] = useState(null);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const liveTotal = expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const previewTotal = isAuthenticated && liveTotal > 0 ? liveTotal : 7000;

  useEffect(() => {
    const handleScroll = () => {
      const offset = 150;
      let current = 'home';

      for (const sec of SECTION_LINKS) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= offset) {
          current = sec.id;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (sectionId) => {
    setMobileMenuOpen(false);
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleTryClick = (feature) => {
    if (isAuthenticated) {
      navigate(feature.targetRoute);
      return;
    }
    setActiveTryFeature(feature);
  };

  return (
    <div id="home" className="min-h-screen goa-page-bg text-[#285B66] scroll-smooth">
      <header className="sticky top-0 z-40 px-4 sm:px-8 pt-3.5">
        <div className="max-w-6xl mx-auto rounded-full bg-[#FFFCF5]/95 backdrop-blur-md border border-[#285B66]/15 shadow-sm px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => scrollToSection('home')}
            className="shrink-0 cursor-pointer text-left"
            aria-label="EquiBalance Home"
          >
            <CoastalBrandLogo />
          </button>

          <nav className="hidden md:flex items-center gap-7 font-label text-sm font-semibold">
            {SECTION_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollToSection(link.id)}
                  className={`py-1 transition cursor-pointer ${
                    isActive
                      ? 'text-[#285B66] border-b-2 border-[#E07A67]'
                      : 'text-[#285B66]/75 hover:text-[#285B66]'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <Link
              to="/login"
              className="rounded-full bg-[#F4E8D3] hover:bg-[#ebd8b7] text-[#285B66] font-label text-sm font-bold px-4 py-2 transition"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="rounded-full bg-[#285B66] hover:bg-[#1e464f] text-[#FFFCF5] font-label text-sm font-bold px-4 py-2 shadow-xs transition"
            >
              Sign Up
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden w-10 h-10 rounded-full bg-[#F4E8D3] flex items-center justify-center text-[#285B66] cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden max-w-6xl mx-auto mt-2 rounded-3xl bg-[#FFFCF5] border border-[#285B66]/15 shadow-lg p-4 space-y-2">
            {SECTION_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => scrollToSection(link.id)}
                className={`w-full text-left rounded-2xl px-4 py-2.5 font-label text-sm font-bold transition ${
                  activeSection === link.id
                    ? 'bg-[#8CCED5]/35 text-[#285B66]'
                    : 'text-[#285B66]/80 hover:bg-[#F4E8D3]/60'
                }`}
              >
                {link.label}
              </button>
            ))}
            <div className="pt-2 border-t border-[#F4E8D3] grid grid-cols-2 gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center rounded-2xl bg-[#F4E8D3] text-[#285B66] font-label text-sm font-bold py-2.5"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center rounded-2xl bg-[#285B66] text-[#FFFCF5] font-label text-sm font-bold py-2.5"
              >
                Sign Up
              </Link>
            </div>
          </div>
        )}
      </header>

      <section ref={heroRef} className="max-w-6xl mx-auto px-4 sm:px-8 pt-6 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative rounded-[34px] overflow-hidden border-4 border-[#FFFCF5] shadow-[0_24px_65px_-22px_rgba(40,91,102,0.38)] min-h-[550px] flex items-center"
        >
          <motion.img
            src={HERO_BEACH_IMG}
            alt="Sunlit beach waves, palms, and golden sand"
            style={{ y: heroImageY, scale: heroImageScale }}
            className="absolute inset-0 w-full h-full object-cover will-change-transform"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(96deg, rgba(255,252,245,0.96) 0%, rgba(255,252,245,0.85) 54%, rgba(255,252,245,0.22) 100%)',
            }}
          />

          <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-7 sm:p-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8E9A9] text-[#285B66] font-label text-xs font-bold px-3.5 py-1 mb-4">
                <Sparkles className="w-3.5 h-3.5 text-[#D97A68]" />
                <span>Coastal Group Expense Companion</span>
              </span>

              <h1 className="font-heading text-4xl sm:text-6xl font-bold tracking-tight text-[#285B66] leading-[1.06]">
                Good Trips.
                <span className="block text-[#E07A67] italic mt-1">Better Balance.</span>
              </h1>

              <p className="mt-4 text-base sm:text-lg text-[#285B66]/85 font-medium max-w-xl leading-relaxed">
                Travel together, split expenses effortlessly and keep every trip financially stress-free.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#285B66] hover:bg-[#1e464f] text-[#FFFCF5] font-label text-sm sm:text-base font-bold px-6 py-3.5 shadow-md hover:-translate-y-0.5 transition"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  type="button"
                  onClick={() => scrollToSection('features')}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#FFFCF5]/95 hover:bg-[#F4E8D3] border border-[#285B66]/20 text-[#285B66] font-label text-sm sm:text-base font-bold px-5 py-3.5 hover:-translate-y-0.5 transition cursor-pointer"
                >
                  <span>Explore Features</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDemoModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#B8DCCB]/70 hover:bg-[#B8DCCB] text-[#285B66] font-label text-xs sm:text-sm font-bold px-4 py-3.5 transition cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Watch Demo</span>
                </button>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl bg-[#FFFCF5]/95 border border-[#285B66]/15 p-5 shadow-xl">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-label text-[11px] font-bold uppercase tracking-wider text-[#285B66]/60">
                      Beach Getaway Preview
                    </p>
                    <p className="font-heading text-2xl font-bold text-[#285B66]">
                      {formatINR(previewTotal)}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#B8DCCB]/65 text-[#24664E] font-label text-[11px] font-bold px-3 py-1">
                    {isAuthenticated ? 'Live Account' : 'Sample View'}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {SAMPLE_PREVIEW_EXPENSES.map((row) => (
                    <div
                      key={row.name}
                      className="rounded-2xl bg-[#F4E8D3]/55 px-3.5 py-2.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="font-label text-xs sm:text-sm font-bold text-[#285B66] truncate">
                          {row.name}
                        </p>
                        <p className="text-[11px] text-[#285B66]/65 truncate">
                          {row.meta}
                        </p>
                      </div>
                      <span className="font-heading text-sm font-bold text-[#285B66] shrink-0">
                        {formatINR(row.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          <svg
            viewBox="0 0 1440 80"
            className="pointer-events-none absolute bottom-0 left-0 w-[106%] h-12 animate-wave-drift"
            preserveAspectRatio="none"
          >
            <path
              d="M0,42 C240,74 480,10 720,42 C960,74 1200,14 1440,42 L1440,80 L0,80 Z"
              fill="#8CCED5"
              fillOpacity="0.65"
            />
            <path
              d="M0,56 C320,30 620,76 960,50 C1200,32 1340,62 1440,54 L1440,80 L0,80 Z"
              fill="#FFFCF5"
            />
          </svg>
        </motion.div>
      </section>

      <section id="features" className="max-w-6xl mx-auto px-4 sm:px-8 py-16 scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <span className="font-label text-xs font-bold uppercase tracking-wider text-[#285B66]/65">
              Features
            </span>
            <h2 className="font-heading text-3xl sm:text-5xl font-bold text-[#285B66] mt-1">
              Everything Your Group Needs, In One Place.
            </h2>
          </div>

          <p className="font-heading italic text-base text-[#285B66]/75">
            Collect moments, not bills ♡
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45 }}
                whileHover={{ y: -5 }}
                className={`h-full rounded-3xl ${item.cardBg} border ${
                  item.signature
                    ? 'border-[#E07A67]/60 ring-2 ring-[#F3A99A]/35'
                    : 'border-[#285B66]/12'
                } p-6 shadow-xs flex flex-col justify-between overflow-hidden`}
              >
                <div>
                  <div className="relative h-40 -mx-6 -mt-6 mb-5 overflow-hidden border-b border-[#285B66]/10">
                    <img
                      src={item.photo}
                      alt={item.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                    {item.signature && (
                      <span className="absolute top-3 right-3 rounded-full bg-[#285B66] text-[#FFFCF5] font-label text-[11px] font-bold px-3 py-1 shadow-sm">
                        Signature Feature
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 mb-3.5">
                    <div
                      className={`w-11 h-11 rounded-2xl ${item.badgeBg} flex items-center justify-center ${item.accent} shrink-0`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-heading text-xl font-bold text-[#285B66]">
                      {item.title}
                    </h3>
                  </div>

                  <p className="text-sm text-[#285B66]/80 leading-relaxed min-h-[44px]">
                    {item.desc}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleTryClick(item)}
                  className="mt-5 inline-flex items-center gap-1.5 font-label text-xs sm:text-sm font-bold text-[#285B66] hover:text-[#D97A68] transition cursor-pointer w-fit"
                >
                  <span>Try</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.article>
            );
          })}
        </div>
      </section>

      <section id="about" className="max-w-6xl mx-auto px-4 sm:px-8 py-16 scroll-mt-24">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="rounded-[34px] bg-[#FFFCF5]/95 border border-[#285B66]/12 p-7 sm:p-12 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-block rounded-full bg-[#8CCED5]/35 text-[#285B66] font-label text-xs font-bold px-3.5 py-1">
              About EquiBalance
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#285B66] leading-tight">
              Making Every Shared Trip Simpler.
            </h2>
            <p className="text-sm sm:text-base text-[#285B66]/82 leading-relaxed">
              EquiBalance was designed to make shared expenses simple, transparent and stress-free.
              Whether friends are travelling together, sharing accommodation or managing everyday
              expenses, everyone can understand their contributions and outstanding balances.
            </p>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="rounded-3xl overflow-hidden border-4 border-[#F4E8D3] shadow-md">
              <img
                src={ABOUT_COAST_IMG}
                alt="Palm trees along a sunlit shoreline"
                className="w-full h-64 sm:h-72 object-cover hover:scale-103 transition-transform duration-500"
              />
            </div>
            <div className="mt-3 sm:mt-0 sm:absolute sm:-bottom-4 sm:-left-4 -rotate-2 rounded-2xl bg-[#F8E9A9] border border-[#C89B6E]/60 px-4 py-2 shadow-md">
              <p className="font-heading italic text-sm font-bold text-[#4A2E14]">
                Plan Better • Travel Happier
              </p>
            </div>
          </div>
        </motion.div>
      </section>

      <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-8 py-16 scroll-mt-24">
        <div className="text-center mb-9">
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#285B66]">
            Got Questions? We&apos;ve Got Answers.
          </h2>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const open = openFaqIndex === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl bg-[#FFFCF5]/95 border border-[#285B66]/12 overflow-hidden shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(open ? -1 : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-heading font-bold text-base text-[#285B66] cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                      open ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {open && (
                  <div className="px-5 pb-4 pt-1 text-sm text-[#285B66]/80 leading-relaxed border-t border-[#F4E8D3]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <footer className="relative overflow-hidden bg-[#FFFCF5]/95 border-t border-[#285B66]/12 px-4 sm:px-8 py-10">
        <svg
          viewBox="0 0 1440 70"
          className="pointer-events-none absolute top-0 left-0 w-full h-5 opacity-45"
          preserveAspectRatio="none"
        >
          <path
            d="M0,32 C360,64 720,0 1080,32 C1260,48 1360,26 1440,32 L1440,0 L0,0 Z"
            fill="#8CCED5"
          />
        </svg>

        <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-2.5">
            <CoastalBrandLogo />
            <p className="font-heading italic font-bold text-base text-[#285B66]">
              Good Trips. Better Balance.
            </p>
            <p className="text-xs sm:text-sm text-[#285B66]/75 max-w-sm leading-relaxed">
              Plan trips, log shared bills, and settle group balances with calm coastal clarity.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2 font-label text-sm font-semibold">
            <p className="text-xs font-bold uppercase tracking-wider text-[#285B66]/60">
              Sections
            </p>
            <div className="flex flex-col gap-1.5">
              {SECTION_LINKS.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollToSection(link.id)}
                  className="text-left hover:text-[#D97A68] transition cursor-pointer"
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-4 space-y-2.5 font-label text-sm font-semibold">
            <p className="text-xs font-bold uppercase tracking-wider text-[#285B66]/60">
              Account &amp; Contact
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                to="/login"
                className="rounded-full bg-[#F4E8D3] text-[#285B66] text-xs font-bold px-4 py-2"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-[#285B66] text-[#FFFCF5] text-xs font-bold px-4 py-2"
              >
                Sign Up
              </Link>
            </div>
            <p className="text-xs text-[#285B66]/75 flex items-center gap-1.5 pt-1">
              <Mail className="w-3.5 h-3.5" />
              <span>support@equibalance.app</span>
            </p>
            <p className="text-xs text-[#285B66]/75 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>Pune, Maharashtra</span>
            </p>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {activeTryFeature && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#193840]/50 backdrop-blur-xs p-3 sm:p-5">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.22 }}
              className="w-full max-w-4xl rounded-[32px] bg-[#FFFCF5] border-4 border-[#FFFCF5] overflow-hidden shadow-2xl max-h-[92vh] flex flex-col"
            >
              <div className="flex items-center justify-between px-5 sm:px-7 py-3.5 bg-[#F4E8D3]/70 border-b border-[#285B66]/12 shrink-0">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-full bg-[#285B66] text-[#FFFCF5] font-label text-[11px] font-bold px-3 py-0.5">
                    Try
                  </span>
                  <span className="font-heading text-lg sm:text-xl font-bold text-[#285B66]">
                    {activeTryFeature.title}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTryFeature(null)}
                  className="w-9 h-9 rounded-full bg-[#FFFCF5] border border-[#285B66]/15 flex items-center justify-center text-[#285B66] cursor-pointer"
                  aria-label="Close try box"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 sm:p-7 overflow-y-auto space-y-5 goa-page-bg">
                {/* 1. CREATE GROUPS: Clear step-by-step flowchart */}
                {activeTryFeature.id === 'groups' && (
                  <div className="rounded-[28px] bg-[#FFFCF5]/95 border-2 border-[#FFFCF5] p-6 sm:p-7 shadow-md space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#285B66]">
                          How Squads Come Together
                        </h3>
                        <p className="text-sm text-[#285B66]/75">
                          {activeTryFeature.guideSubtitle}
                        </p>
                      </div>
                      <img
                        src={FEAT_GROUPS_IMG}
                        alt="Friends planning a coastal trip"
                        className="w-full sm:w-36 h-20 object-cover rounded-2xl border border-[#285B66]/15"
                      />
                    </div>

                    <div className="overflow-x-auto pb-2">
                      <svg
                        viewBox="0 0 840 140"
                        className="w-full min-w-[680px] h-auto"
                        role="img"
                        aria-label="How squads come together flowchart"
                      >
                        <defs>
                          <marker
                            id="groupArrow"
                            viewBox="0 0 10 10"
                            refX="8"
                            refY="5"
                            markerWidth="7"
                            markerHeight="7"
                            orient="auto-start-reverse"
                          >
                            <path d="M 0 1 L 10 5 L 0 9 z" fill="#285B66" />
                          </marker>
                        </defs>
                        <line
                          x1="184"
                          y1="70"
                          x2="226"
                          y2="70"
                          stroke="#285B66"
                          strokeWidth="2.5"
                          markerEnd="url(#groupArrow)"
                        />
                        <line
                          x1="394"
                          y1="70"
                          x2="436"
                          y2="70"
                          stroke="#285B66"
                          strokeWidth="2.5"
                          markerEnd="url(#groupArrow)"
                        />
                        <line
                          x1="604"
                          y1="70"
                          x2="646"
                          y2="70"
                          stroke="#285B66"
                          strokeWidth="2.5"
                          markerEnd="url(#groupArrow)"
                        />
                        {activeTryFeature.steps.map((s, idx) => {
                          const x = 14 + idx * 210;
                          const fills = ['#FFFCF5', '#F4E8D3', '#E3F3EC', '#FDE6DF'];
                          return (
                            <g key={s.step}>
                              <rect
                                x={x}
                                y="20"
                                width="170"
                                height="100"
                                rx="20"
                                fill={fills[idx]}
                                stroke="#285B66"
                                strokeWidth="2"
                              />
                              <text
                                x={x + 18}
                                y="48"
                                fill="#E07A67"
                                fontSize="12"
                                fontWeight="800"
                              >
                                STEP {s.step}
                              </text>
                              <text
                                x={x + 18}
                                y="74"
                                fill="#285B66"
                                fontSize="16"
                                fontWeight="700"
                              >
                                {s.title}
                              </text>
                              <text
                                x={x + 18}
                                y="98"
                                fill="#285B66"
                                fillOpacity="0.8"
                                fontSize="12.5"
                              >
                                {s.detail}
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                  </div>
                )}

                {/* 2. SHARED EXPENSES */}
                {activeTryFeature.id === 'expenses' && (
                  <div className="rounded-[28px] bg-[#FFFCF5]/95 border-2 border-[#FFFCF5] p-6 sm:p-7 shadow-md space-y-5">
                    <div>
                      <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#285B66]">
                        Shared Expenses Breakdown
                      </h3>
                      <p className="text-sm text-[#285B66]/75">
                        {activeTryFeature.guideSubtitle}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {SHARED_EXPENSE_SAMPLES.map((exp, i) => (
                        <motion.div
                          key={exp.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.08 }}
                          className="rounded-2xl bg-white border border-[#285B66]/12 p-4 flex flex-col justify-between space-y-3"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="rounded-full bg-[#F4E8D3] text-[#285B66] font-label text-[10px] font-bold px-2.5 py-0.5">
                                {exp.tag}
                              </span>
                              <span className="font-heading text-lg font-bold text-[#285B66]">
                                {formatINR(exp.total)}
                              </span>
                            </div>
                            <h4 className="font-heading text-base font-bold text-[#285B66] mt-2">
                              {exp.title}
                            </h4>
                          </div>

                          <div className="h-2 w-full rounded-full bg-[#F4E8D3] overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.min(100, (exp.total / 4800) * 100)}%`,
                                backgroundColor: exp.barColor,
                              }}
                            />
                          </div>

                          <div className="space-y-2">
                            {exp.payers.map((person) => (
                              <div key={person.name} className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <img
                                    src={person.avatar}
                                    alt={person.name}
                                    className="w-7 h-7 rounded-full object-cover border border-[#285B66]/20 shrink-0"
                                  />
                                  <span className="font-label text-xs font-bold text-[#285B66] truncate">
                                    {person.name}
                                  </span>
                                </div>
                                <span className="text-[11px] font-semibold text-[#285B66]/75 shrink-0">
                                  {person.share}
                                </span>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. FLEXIBLE SPLITTING */}
                {activeTryFeature.id === 'splitting' && (
                  <div className="rounded-[28px] bg-[#FFFCF5]/95 border-2 border-[#FFFCF5] p-6 sm:p-7 shadow-md space-y-5">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#285B66]">
                          Flexible Splitting • ₹3,000 Bill
                        </h3>
                        <p className="text-sm text-[#285B66]/75">
                          {activeTryFeature.guideSubtitle}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#F8E9A9] text-[#7A5816] font-label text-xs font-bold px-3.5 py-1">
                        Custom Shares
                      </span>
                    </div>

                    <div className="w-full h-5 rounded-full overflow-hidden flex border border-[#285B66]/15">
                      {FLEXIBLE_SPLIT_MEMBERS.map((m) => (
                        <div
                          key={m.name}
                          className={`${m.color} h-full`}
                          style={{ width: `${m.percent}%` }}
                          title={`${m.name}: ${m.percent}%`}
                        />
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {FLEXIBLE_SPLIT_MEMBERS.map((m) => (
                        <div
                          key={m.name}
                          className="rounded-2xl bg-white border border-[#285B66]/12 p-4 flex flex-col items-center text-center space-y-2"
                        >
                          <img
                            src={m.avatar}
                            alt={m.name}
                            className="w-16 h-16 rounded-full object-cover border-2 border-[#8CCED5]"
                          />
                          <p className="font-heading text-base font-bold text-[#285B66]">
                            {m.name}
                          </p>
                          <p className="text-[11px] text-[#285B66]/70">{m.role}</p>
                          <div className="w-full bg-[#F4E8D3]/60 rounded-xl py-1.5 px-2">
                            <span className="font-heading text-lg font-bold text-[#285B66]">
                              {formatINR(m.amount)}
                            </span>
                            <span className="block font-label text-[10px] font-bold text-[#285B66]/65">
                              {m.percent}% share
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 4. GROUP BALANCES */}
                {activeTryFeature.id === 'balances' && (
                  <div className="rounded-[28px] bg-[#FFFCF5]/95 border-2 border-[#FFFCF5] p-6 sm:p-7 shadow-md space-y-5">
                    <div>
                      <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#285B66]">
                        Squads in Sync
                      </h3>
                      <p className="text-sm text-[#285B66]/75">
                        {activeTryFeature.guideSubtitle}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {BALANCE_GROUPS.map((grp) => (
                        <div
                          key={grp.squad}
                          className={`rounded-3xl border-2 ${grp.accent} p-5 space-y-3.5`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Users className="w-4 h-4 text-[#285B66]" />
                              <h4 className="font-heading text-lg font-bold text-[#285B66]">
                                {grp.squad}
                              </h4>
                            </div>
                            <span className="rounded-full bg-[#FFFCF5] text-[#24664E] font-label text-[11px] font-bold px-3 py-0.5 border border-[#B8DCCB]">
                              {grp.netStatus}
                            </span>
                          </div>

                          <div className="space-y-2">
                            {grp.members.map((member) => (
                              <div
                                key={member.name}
                                className="rounded-2xl bg-[#FFFCF5] px-3.5 py-2.5 flex items-center justify-between gap-2 border border-[#285B66]/10"
                              >
                                <div className="flex items-center gap-2.5">
                                  <img
                                    src={member.avatar}
                                    alt={member.name}
                                    className="w-8 h-8 rounded-full object-cover"
                                  />
                                  <span className="font-label text-sm font-bold text-[#285B66]">
                                    {member.name}
                                  </span>
                                </div>
                                <span
                                  className={`font-heading text-sm font-bold px-2.5 py-0.5 rounded-full ${
                                    member.positive
                                      ? 'bg-[#E3F3EC] text-[#24664E]'
                                      : 'bg-[#FDE6DF] text-[#B84A39]'
                                  }`}
                                >
                                  {member.delta}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. SMART SETTLEMENT */}
                {activeTryFeature.id === 'settlement' && (
                  <div className="relative rounded-[28px] overflow-hidden border-2 border-[#FFFCF5] bg-[#FFFCF5]/95 p-6 sm:p-8 shadow-md">
                    <div className="text-center mb-6">
                      <h3 className="font-heading text-3xl sm:text-4xl font-bold text-[#285B66]">
                        Smart Settlement
                      </h3>
                      <p className="text-sm text-[#285B66]/75 mt-1">
                        Let EquiBalance handle the rest!
                      </p>
                    </div>

                    <div className="grid grid-cols-3 items-center gap-3 max-w-xl mx-auto mb-6">
                      <div className="flex flex-col items-center text-center">
                        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#FDE6DF] border-2 border-[#F3A99A] flex flex-col items-center justify-center p-2">
                          <span className="font-label text-xs font-bold text-[#285B66]">
                            You
                          </span>
                          <span className="text-[11px] font-semibold text-[#B84A39]">
                            Owe
                          </span>
                          <span className="font-heading text-lg font-bold text-[#B84A39]">
                            ₹650
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-center justify-center gap-1.5">
                        <div className="flex items-center gap-2 text-[#285B66]">
                          <ArrowRight className="w-4 h-4 text-[#8CCED5]" />
                          <div className="w-12 h-12 rounded-2xl bg-[#F8E9A9]/80 flex items-center justify-center">
                            <Handshake className="w-6 h-6 text-[#285B66]" />
                          </div>
                          <ArrowRight className="w-4 h-4 text-[#E07A67]" />
                        </div>
                      </div>

                      <div className="flex flex-col items-center text-center">
                        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#E3F3EC] border-2 border-[#B8DCCB] flex flex-col items-center justify-center p-2">
                          <span className="font-label text-xs font-bold text-[#285B66]">
                            Riya
                          </span>
                          <span className="text-[11px] font-semibold text-[#24664E]">
                            Is Owed
                          </span>
                          <span className="font-heading text-lg font-bold text-[#24664E]">
                            ₹650
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="max-w-md mx-auto space-y-3 text-center">
                      <p className="font-heading text-lg font-bold text-[#285B66]">
                        Suggested Settlement
                      </p>
                      <div className="rounded-2xl bg-[#F4E8D3]/70 border border-[#285B66]/12 py-3 px-4 font-label text-sm font-bold text-[#285B66]">
                        Pay ₹650 to Riya
                      </div>
                      <button
                        type="button"
                        onClick={() => {}}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#285B66] hover:bg-[#1d454e] text-[#FFFCF5] font-label text-sm font-bold py-3.5 shadow-sm transition cursor-pointer"
                      >
                        <span>Mark as Settled</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-6 flex flex-wrap justify-end gap-2">
                      <span className="-rotate-2 rounded-lg bg-[#E9C496] border border-[#9C6B3B] px-3 py-1 font-heading text-xs font-bold text-[#4A2E14]">
                        Settle Today,
                      </span>
                      <span className="rotate-1 rounded-lg bg-[#F3A99A] border border-[#9C6B3B] px-3 py-1 font-heading italic text-xs font-bold text-[#4A2E14]">
                        Travel Happy ♡
                      </span>
                    </div>
                  </div>
                )}

                {/* 6. EXPENSE HISTORY */}
                {activeTryFeature.id === 'history' && (
                  <div className="rounded-[28px] bg-[#FFFCF5]/95 border-2 border-[#FFFCF5] p-6 sm:p-7 shadow-md space-y-5">
                    <div>
                      <h3 className="font-heading text-3xl font-bold text-[#285B66]">
                        Expense History
                      </h3>
                      <div className="mt-3 rounded-2xl bg-white border border-[#285B66]/15 px-4 py-2.5 text-sm text-[#285B66]/55">
                        Search expenses...
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {['All', 'Food', 'Travel', 'Accommodation', 'Shopping'].map(
                        (tag, i) => (
                          <span
                            key={tag}
                            className={`rounded-full px-4 py-1.5 font-label text-xs font-bold ${
                              i === 0
                                ? 'bg-[#285B66] text-[#FFFCF5]'
                                : 'bg-[#F4E8D3]/80 text-[#285B66]'
                            }`}
                          >
                            {tag}
                          </span>
                        )
                      )}
                    </div>

                    <div className="relative pl-7 space-y-3 before:content-[''] before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-[2px] before:bg-[#8CCED5]">
                      {[
                        {
                          title: "Dinner at The Fisherman's Wharf",
                          meta: '₹2,000 • Apr 26, 2025',
                          dot: 'bg-[#E07A67]',
                          badge: 'bg-[#FDE6DF] text-[#8A3222]',
                          label: 'Food',
                        },
                        {
                          title: 'Taxi to Beach',
                          meta: '₹350 • Apr 25, 2025',
                          dot: 'bg-[#8CCED5]',
                          badge: 'bg-[#8CCED5]/30 text-[#285B66]',
                          label: 'Travel',
                        },
                        {
                          title: 'Beach Resort Stay',
                          meta: '₹4,500 • Apr 24, 2025',
                          dot: 'bg-[#285B66]',
                          badge: 'bg-[#E3F3EC] text-[#24664E]',
                          label: 'Accommodation',
                        },
                        {
                          title: 'Souvenirs',
                          meta: '₹1,200 • Apr 22, 2025',
                          dot: 'bg-[#E5B85B]',
                          badge: 'bg-[#F8E9A9]/75 text-[#7A5816]',
                          label: 'Shopping',
                        },
                      ].map((row) => (
                        <div
                          key={row.title}
                          className={`relative rounded-2xl bg-white border border-[#285B66]/10 px-4 py-3 flex items-center justify-between gap-3 before:content-[''] before:absolute before:-left-[22px] before:top-1/2 before:-translate-y-1/2 before:w-2.5 before:h-2.5 before:rounded-full ${row.dot}`}
                        >
                          <div>
                            <p className="font-heading text-base font-bold text-[#285B66]">
                              {row.title}
                            </p>
                            <p className="text-xs text-[#285B66]/70">{row.meta}</p>
                          </div>
                          <span
                            className={`rounded-full px-3 py-1 font-label text-[11px] font-bold ${row.badge}`}
                          >
                            {row.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveTryFeature(null)}
                    className="rounded-2xl bg-[#FFFCF5] border border-[#285B66]/20 text-[#285B66] font-label text-xs sm:text-sm font-bold px-4 py-2.5 cursor-pointer"
                  >
                    Close
                  </button>
                  <Link
                    to="/login"
                    state={{ redirectTo: activeTryFeature.targetRoute }}
                    onClick={() => setActiveTryFeature(null)}
                    className="rounded-2xl bg-[#F4E8D3] text-[#285B66] font-label text-xs sm:text-sm font-bold px-4 py-2.5"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    state={{ redirectTo: activeTryFeature.targetRoute }}
                    onClick={() => setActiveTryFeature(null)}
                    className="inline-flex items-center gap-1.5 rounded-2xl bg-[#285B66] hover:bg-[#1e464f] text-[#FFFCF5] font-label text-xs sm:text-sm font-bold px-5 py-2.5"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {demoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#193840]/45 backdrop-blur-xs p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-3xl bg-[#FFFCF5] border border-[#285B66]/15 p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-heading text-2xl font-bold text-[#285B66]">
                How EquiBalance Works
              </h3>
              <button
                type="button"
                onClick={() => setDemoModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F4E8D3] flex items-center justify-center text-[#285B66] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#285B66]/80 leading-relaxed mb-5">
              1. Create a trip space and invite your group members.
              <br />
              2. Log bills using equal or custom splits.
              <br />
              3. Review Smart Settlement to clear balances in minimal transfers.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDemoModalOpen(false)}
                className="rounded-xl bg-[#F4E8D3] text-[#285B66] font-label text-xs font-bold px-4 py-2.5 cursor-pointer"
              >
                Close
              </button>
              <Link
                to="/register"
                className="rounded-xl bg-[#285B66] text-[#FFFCF5] font-label text-xs font-bold px-4 py-2.5"
              >
                Get Started
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
