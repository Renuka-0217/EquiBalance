import { motion } from 'framer-motion';

export default function EquiBalanceLogo({ size = 'md', showTagline = false }) {
  const iconBox =
    size === 'sm'
      ? 'w-9 h-9 rounded-2xl'
      : size === 'lg'
      ? 'w-14 h-14 rounded-3xl'
      : 'w-11 h-11 rounded-2xl';

  const brandText =
    size === 'sm'
      ? 'text-2xl'
      : size === 'lg'
      ? 'text-4xl'
      : 'text-3xl';

  return (
    <motion.div
      whileHover={{ scale: 1.03 }}
      transition={{ type: 'spring', stiffness: 360, damping: 22 }}
      className="inline-flex items-center gap-2.5 select-none"
    >
      <div
        className={`${iconBox} bg-gradient-to-br from-[#FFF4D6] via-[#FDE4C4] to-[#CBEAF2] border border-[#E5D5B8] shadow-sm flex items-center justify-center shrink-0 overflow-hidden`}
      >
        <svg viewBox="0 0 64 64" className="w-4/5 h-4/5" fill="none">
          {/* Warm pastel sun */}
          <circle cx="43" cy="21" r="9" fill="#F7C568" />
          {/* Sand mound */}
          <path
            d="M6 46C18 40 44 40 58 46V58H6V46Z"
            fill="#F3D9A4"
          />
          {/* Ocean wave */}
          <path
            d="M4 49C13 45 21 53 31 49C41 45 50 53 60 48V58H4V49Z"
            fill="#7CC6D6"
          />
          {/* Palm trunk */}
          <path
            d="M23 45C23 36 25 29 29 23"
            stroke="#8B5A2B"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Palm fronds */}
          <path
            d="M29 23C22 17 14 19 11 25C17 24 23 24 29 23Z"
            fill="#4A8B68"
          />
          <path
            d="M29 23C35 16 44 17 48 23C41 23 35 23 29 23Z"
            fill="#5BA37C"
          />
          <path
            d="M29 23C25 14 29 9 35 10C33 15 31 19 29 23Z"
            fill="#3D7557"
          />
        </svg>
      </div>

      <div className="leading-none">
        <span className={`font-script font-bold ${brandText} text-[#1F3A44] tracking-tight block`}>
          EquiBalance
        </span>
        {showTagline && (
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#5C6E76] block mt-0.5">
            Trips · Splits · Calm Settlements
          </span>
        )}
      </div>
    </motion.div>
  );
}
