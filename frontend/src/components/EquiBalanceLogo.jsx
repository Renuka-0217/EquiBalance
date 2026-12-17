import { motion } from 'framer-motion';

export default function EquiBalanceLogo({ size = 'md', showTagline = false }) {
  const iconSize =
    size === 'sm'
      ? 'h-9 w-9'
      : size === 'lg'
      ? 'h-16 w-16'
      : 'h-10 w-10 sm:h-11 sm:w-11';

  const textSize =
    size === 'sm'
      ? 'text-lg'
      : size === 'lg'
      ? 'text-3xl'
      : 'text-xl sm:text-2xl';

  return (
    <motion.div
      whileHover={{ scale: 1.03 }}
      transition={{ type: 'spring', stiffness: 360, damping: 22 }}
      className="inline-flex items-center gap-2.5 select-none"
    >
      <div
        className={`${iconSize} rounded-xl bg-white border border-[#E6DEC8] shadow-xs overflow-hidden flex items-center justify-center shrink-0 p-0.5`}
      >
        <img
          src="/Equibalance-logo.png"
          alt="EquiBalance"
          className="h-full w-full object-contain"
        />
      </div>

      <div className="flex flex-col justify-center leading-none">
        <span className={`font-editorial font-extrabold tracking-tight ${textSize}`}>
          <span className="text-[#1D6872]">Equi</span>
          <span className="text-[#EE6C54]">Balance</span>
        </span>
        {showTagline && (
          <span className="text-[10px] font-semibold text-[#5C6E76] tracking-wider uppercase mt-0.5">
            Plan • Split • Settle • Enjoy
          </span>
        )}
      </div>
    </motion.div>
  );
}
