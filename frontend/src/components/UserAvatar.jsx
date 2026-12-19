import AvatarSticker from './AvatarSticker';

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export default function UserAvatar({
  user,
  email,
  name,
  stickerId,
  photoUrl,
  size = 'md',
  className = '',
}) {
  const currentEmail = normalizeEmail(user?.email);
  const targetEmail = normalizeEmail(email);
  const isCurrentUser = Boolean(currentEmail && targetEmail && currentEmail === targetEmail);

  const localPhoto =
    typeof window !== 'undefined'
      ? localStorage.getItem('equibalance_photo_override') || ''
      : '';

  const localSticker =
    typeof window !== 'undefined'
      ? localStorage.getItem('equibalance_sticker_override') || ''
      : '';

  const resolvedPhoto =
    photoUrl ||
    (isCurrentUser ? localPhoto || user?.photoUrl || user?.avatarUrl || '' : '');

  const resolvedSticker =
    (isCurrentUser ? localSticker || user?.avatarSticker : stickerId) ||
    stickerId ||
    'woman-classic';

  const sizeMap = {
    xs: 'w-6 h-6',
    sm: 'w-9 h-9',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
  };

  if (resolvedPhoto) {
    return (
      <img
        src={resolvedPhoto}
        alt={name || user?.name || 'Profile photo'}
        className={`${sizeMap[size] || sizeMap.md} rounded-full object-cover border border-[#285B66]/20 shrink-0 ${className}`}
      />
    );
  }

  return (
    <span className={`inline-flex shrink-0 ${className}`}>
      <AvatarSticker size={size} stickerId={resolvedSticker} />
    </span>
  );
}
