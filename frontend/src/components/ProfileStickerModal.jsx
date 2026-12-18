import { useEffect, useState } from 'react';
import { X, User, KeyRound, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import AvatarSticker, { StickerPicker } from './AvatarSticker';
import { useEquiBalance } from '../context/EquiBalanceContext';

export default function ProfileStickerModal({ open, onClose }) {
  const { user, updateProfileSticker, updateProfileDetails, resetPassword } =
    useEquiBalance();

  const [tab, setTab] = useState('profile'); // 'profile' | 'sticker' | 'password'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });

  useEffect(() => {
    if (open) {
      setName(user?.name || '');
      setEmail(user?.email || '');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setStatus({ type: '', message: '' });
    }
  }, [open, user]);

  if (!open) return null;

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    if (!name.trim() || !email.trim()) {
      setStatus({ type: 'error', message: 'Name and email are required.' });
      return;
    }
    updateProfileDetails({
      name: name.trim(),
      email: email.trim(),
      avatarSticker: user?.avatarSticker || 'man-classic',
    });
    setStatus({ type: 'success', message: 'Profile details updated.' });
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    try {
      await resetPassword({ currentPassword, newPassword, confirmPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setStatus({
        type: 'success',
        message: 'Password reset saved locally. Connect backend endpoint to persist in DB.',
      });
    } catch (err) {
      setStatus({ type: 'error', message: err?.message || 'Could not reset password.' });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#193840]/45 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-3xl bg-[#FFFCF5] border border-[#285B66]/15 p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <AvatarSticker size="lg" stickerId={user?.avatarSticker || 'man-classic'} />
            <div className="min-w-0">
              <h3 className="font-heading text-xl font-bold text-[#285B66] truncate">
                {user?.name || 'Account'}
              </h3>
              <p className="text-xs text-[#285B66]/70 truncate">
                {user?.email || 'Manage profile & security'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#F4E8D3] flex items-center justify-center text-[#285B66] cursor-pointer shrink-0"
            aria-label="Close profile modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[#F4E8D3]/70 p-1">
          <button
            type="button"
            onClick={() => {
              setTab('profile');
              setStatus({ type: '', message: '' });
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 font-label text-xs font-bold transition cursor-pointer ${
              tab === 'profile'
                ? 'bg-[#285B66] text-[#FFFCF5]'
                : 'text-[#285B66] hover:bg-[#FFFCF5]/60'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Profile</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('sticker');
              setStatus({ type: '', message: '' });
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 font-label text-xs font-bold transition cursor-pointer ${
              tab === 'sticker'
                ? 'bg-[#285B66] text-[#FFFCF5]'
                : 'text-[#285B66] hover:bg-[#FFFCF5]/60'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Stickers</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('password');
              setStatus({ type: '', message: '' });
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 font-label text-xs font-bold transition cursor-pointer ${
              tab === 'password'
                ? 'bg-[#285B66] text-[#FFFCF5]'
                : 'text-[#285B66] hover:bg-[#FFFCF5]/60'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Password</span>
          </button>
        </div>

        {status.message && (
          <div
            className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold border ${
              status.type === 'success'
                ? 'bg-[#B8DCCB]/50 border-[#3B8A6E]/40 text-[#24664E]'
                : 'bg-[#F3A99A]/35 border-[#E07A67]/50 text-[#8A3222]'
            }`}
          >
            {status.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{status.message}</span>
          </div>
        )}

        {tab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="space-y-3.5">
            <div>
              <label className="block font-label text-xs font-bold text-[#285B66] mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-2xl bg-white border border-[#285B66]/20 px-4 py-2.5 text-sm text-[#285B66] outline-none focus:border-[#285B66]"
              />
            </div>
            <div>
              <label className="block font-label text-xs font-bold text-[#285B66] mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl bg-white border border-[#285B66]/20 px-4 py-2.5 text-sm text-[#285B66] outline-none focus:border-[#285B66]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-2xl bg-[#F4E8D3] text-[#285B66] font-label text-xs font-bold px-4 py-2.5 cursor-pointer"
              >
                Close
              </button>
              <button
                type="submit"
                className="rounded-2xl bg-[#285B66] hover:bg-[#1d454e] text-[#FFFCF5] font-label text-xs font-bold px-5 py-2.5 cursor-pointer"
              >
                Save Profile
              </button>
            </div>
          </form>
        )}

        {tab === 'sticker' && (
          <div className="space-y-4">
            <StickerPicker
              value={user?.avatarSticker || 'man-classic'}
              onChange={(stickerId) => {
                updateProfileSticker(stickerId);
                setStatus({ type: 'success', message: 'Profile sticker updated.' });
              }}
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-2xl bg-[#285B66] hover:bg-[#1d454e] text-[#FFFCF5] font-label text-xs font-bold px-5 py-2.5 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}

        {tab === 'password' && (
          <form onSubmit={handleResetPassword} className="space-y-3">
            <div>
              <label className="block font-label text-xs font-bold text-[#285B66] mb-1">
                Current Password
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-2xl bg-white border border-[#285B66]/20 px-4 py-2.5 text-sm text-[#285B66] outline-none focus:border-[#285B66]"
              />
            </div>
            <div>
              <label className="block font-label text-xs font-bold text-[#285B66] mb-1">
                New Password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-2xl bg-white border border-[#285B66]/20 px-4 py-2.5 text-sm text-[#285B66] outline-none focus:border-[#285B66]"
              />
            </div>
            <div>
              <label className="block font-label text-xs font-bold text-[#285B66] mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-2xl bg-white border border-[#285B66]/20 px-4 py-2.5 text-sm text-[#285B66] outline-none focus:border-[#285B66]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-2xl bg-[#F4E8D3] text-[#285B66] font-label text-xs font-bold px-4 py-2.5 cursor-pointer"
              >
                Close
              </button>
              <button
                type="submit"
                className="rounded-2xl bg-[#285B66] hover:bg-[#1d454e] text-[#FFFCF5] font-label text-xs font-bold px-5 py-2.5 cursor-pointer"
              >
                Reset Password
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
