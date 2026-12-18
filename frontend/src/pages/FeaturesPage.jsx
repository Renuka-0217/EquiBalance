import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Users,
  Wallet,
  PieChart,
  BarChart3,
  Handshake,
  History,
  ArrowRight,
} from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';

const FEATURES = [
  {
    title: 'Create Groups',
    desc: 'Bring your travel crew, roommates, or college friends together in one clean space.',
    icon: Users,
    bg: 'bg-[#FFFCF5]',
    iconBg: 'bg-[#B8DCCB]/45',
    iconColor: 'text-[#285B66]',
    to: '/groups',
    featured: false,
  },
  {
    title: 'Add Shared Expenses',
    desc: 'Log beach shacks, cabs, stays, and shopping in seconds with exact INR amounts.',
    icon: Wallet,
    bg: 'bg-[#FFFCF5]',
    iconBg: 'bg-[#8CCED5]/35',
    iconColor: 'text-[#285B66]',
    to: '/add-expense',
    featured: false,
  },
  {
    title: 'Flexible Expense Splitting',
    desc: 'Split equally across members or enter custom shares with live total validation.',
    icon: PieChart,
    bg: 'bg-[#FFFCF5]',
    iconBg: 'bg-[#F8E9A9]/65',
    iconColor: 'text-[#8C6418]',
    to: '/add-expense',
    featured: false,
  },
  {
    title: 'Track Group Balances',
    desc: 'Know who owes what instantly across Total Spending, You Owe, and You Are Owed.',
    icon: BarChart3,
    bg: 'bg-[#FFFCF5]',
    iconBg: 'bg-[#B8DCCB]/45',
    iconColor: 'text-[#285B66]',
    to: '/dashboard',
    featured: false,
  },
  {
    title: 'Smart Settlement',
    desc: 'Settle up in the minimum practical number of transfers with Pending → Settled tracking.',
    icon: Handshake,
    bg: 'bg-[#FDE6DF]',
    iconBg: 'bg-[#F3A99A]/60',
    iconColor: 'text-[#285B66]',
    to: '/settlement',
    featured: true,
  },
  {
    title: 'Trip Expense History',
    desc: 'Relive your journey with a chronological timeline filterable by Food, Travel, and Stay.',
    icon: History,
    bg: 'bg-[#FFFCF5]',
    iconBg: 'bg-[#8CCED5]/35',
    iconColor: 'text-[#285B66]',
    to: '/history',
    featured: false,
  },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen goa-page-bg text-[#285B66] flex flex-col">
      <PublicNavbar />

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-8 py-10 sm:py-14 flex-1">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h1 className="font-heading text-3xl sm:text-5xl font-bold text-[#285B66] leading-tight">
            Powerful Features for Your Next Getaway
          </h1>
          <p className="mt-3 text-sm sm:text-base font-medium text-[#285B66]/75">
            Plan. Split. Settle. All in one place.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* 6 Feature Cards Grid */}
          <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Link
                    to={item.to}
                    className={`group flex flex-col items-center text-center h-full rounded-3xl p-6 border transition shadow-sm hover:-translate-y-1.5 hover:shadow-md ${
                      item.bg
                    } ${
                      item.featured
                        ? 'border-[#E68A77] ring-2 ring-[#F3A99A]/40'
                        : 'border-[#285B66]/12'
                    }`}
                  >
                    <div
                      className={`w-14 h-14 rounded-2xl ${item.iconBg} flex items-center justify-center mb-4`}
                    >
                      <Icon className={`w-7 h-7 ${item.iconColor}`} />
                    </div>
                    <h2 className="font-heading text-lg font-bold text-[#285B66]">
                      {item.title}
                    </h2>
                    <p className="mt-2 text-xs sm:text-sm text-[#285B66]/75 leading-relaxed flex-1">
                      {item.desc}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1 font-label text-xs font-bold text-[#285B66] group-hover:text-[#D97A68] transition">
                      <span>Open</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                </motion.div>
              );
            })}
          </div>

          {/* Coastal Wooden Signpost Column */}
          <div className="lg:col-span-3 flex lg:flex-col items-center justify-center gap-3">
            {['Plan Better', 'Travel Happier', 'Stay Balanced'].map((text, i) => (
              <div
                key={text}
                className={`w-full max-w-[200px] rounded-xl border-2 border-[#B98B56] bg-[#F4E8D3] px-4 py-3 text-center font-heading font-bold text-sm text-[#4A2E14] shadow-sm ${
                  i === 1 ? 'rotate-2 bg-[#F8E9A9]/80' : '-rotate-1'
                }`}
              >
                {text}
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
