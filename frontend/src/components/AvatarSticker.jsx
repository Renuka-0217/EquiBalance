export const AVATAR_STICKERS = [
  { id: 'woman-classic', emoji: '👩', label: 'Woman', bg: '#FDE6DF' },
  { id: 'woman-crown', emoji: '👸', label: 'Queen', bg: '#F3A99A' },
  { id: 'woman-glasses', emoji: '👩‍ glasses', label: 'Glasses Woman', bg: '#DCEEF2' },
  { id: 'woman-tip', emoji: '💁‍♀️', label: 'Sassy Woman', bg: '#E8DDF5' },
  { id: 'woman-dance', emoji: '💃', label: 'Dance Woman', bg: '#F9C4B8' },
  { id: 'woman-wave', emoji: '🙋‍♀️', label: 'Wave Woman', bg: '#B8DCCB' },
  { id: 'man-classic', emoji: '👨', label: 'Man', bg: '#8CCED5' },
  { id: 'man-crown', emoji: '🫅', label: 'Royal Man', bg: '#F8E9A9' },
  { id: 'man-beard', emoji: '🧔', label: 'Beard Man', bg: '#E6D5B8' },
  { id: 'man-wave', emoji: '🙋‍♂️', label: 'Wave Man', bg: '#B2E0E6' },
  { id: 'smiley-joy', emoji: '😊', label: 'Smiley', bg: '#FFF1B8' },
  { id: 'laughing-lol', emoji: '😂', label: 'Laughing', bg: '#F4E8D3' },
];

export function getStickerById(id) {
  return AVATAR_STICKERS.find((s) => s.id === id) || AVATAR_STICKERS[0];
}

export default function AvatarSticker({ stickerId, size = 'md', className = '' }) {
  const sticker = getStickerById(stickerId);
  const displayEmoji = sticker.id === 'woman-glasses' ? '👩‍💻' : sticker.emoji;
  const sizeClasses = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-sm',
    md: 'w-11 h-11 text-xl',
    lg: 'w-16 h-16 text-3xl',
    xl: 'w-20 h-20 text-4xl',
  };

  return (
    <div
      className={`rounded-full flex items-center justify-center border-2 border-[#285B66]/15 shadow-xs shrink-0 select-none ${sizeClasses[size] || sizeClasses.md} ${className}`}
      style={{ backgroundColor: sticker.bg }}
      title={sticker.label}
      aria-label={sticker.label}
    >
      <span role="img" aria-label={sticker.label}>
        {displayEmoji}
      </span>
    </div>
  );
}

export function StickerPicker({ value, onChange }) {
  return (
    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
      {AVATAR_STICKERS.map((s) => {
        const selected = value === s.id;
        const emoji = s.id === 'woman-glasses' ? '👩‍💻' : s.emoji;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => onChange(s.id)}
            title={s.label}
            className={`h-12 rounded-2xl flex items-center justify-center text-2xl border-2 transition cursor-pointer ${
              selected
                ? 'border-[#285B66] scale-105 shadow-sm ring-2 ring-[#8CCED5]/60'
                : 'border-transparent hover:border-[#285B66]/30'
            }`}
            style={{ backgroundColor: s.bg }}
          >
            <span>{emoji}</span>
          </button>
        );
      })}
    </div>
  );
}
