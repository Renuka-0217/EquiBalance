export default function CoastalBrandLogo({ compact = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="w-10 h-10 rounded-2xl bg-[#FFFDF8] border border-[#8CCED5]/60 shadow-xs flex items-center justify-center shrink-0">
        <svg viewBox="0 0 64 64" className="w-7 h-7" fill="none">
          <circle cx="43" cy="20" r="9" fill="#F8E9A9" stroke="#E5B85B" strokeWidth="2" />
          <path
            d="M23 47C23 36 26 28 31 21"
            stroke="#7C5332"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M31 21C23 15 14 17 11 23C17 22 24 22 31 21Z"
            fill="#4B8B74"
          />
          <path
            d="M31 21C38 14 47 16 51 22C44 22 37 22 31 21Z"
            fill="#66A88E"
          />
          <path
            d="M5 49C14 44 23 53 33 48C43 43 52 52 59 47V58H5V49Z"
            fill="#8CCED5"
          />
        </svg>
      </div>

      {!compact && (
        <div className="leading-tight">
          <span className="font-heading text-xl sm:text-2xl font-bold tracking-tight">
            <span className="text-[#285B66]">Equi</span>
            <span className="text-[#E68A77]">Balance</span>
          </span>
        </div>
      )}
    </div>
  );
}
