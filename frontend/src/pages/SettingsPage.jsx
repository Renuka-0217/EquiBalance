import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Settings,
  User,
  SlidersHorizontal,
  ShieldCheck,
  Check,
  LogOut,
  Upload,
  Trash2,
  Moon,
  Sun,
  HelpCircle,
  FileText,
  Lock,
  ChevronRight,
  X,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import AvatarSticker from '../components/AvatarSticker';
import UserAvatar from '../components/UserAvatar';
import { useEquiBalance } from '../context/EquiBalanceContext';

const STICKER_OPTIONS = [
  'woman-classic',
  'man-classic',
  'woman-glasses',
  'man-beard',
  'woman-bun',
  'man-cap',
];

const DEFAULT_PREFS = {
  defaultSplit: 'EQUAL',
  currency: 'INR',
  notifyExpenses: true,
  notifySettlements: true,
  confirmBeforeDelete: true,
  darkMode: false,
  privateProfile: false,
};

const HELP_ITEMS = [
  {
    q: 'Two-step settlement confirmation',
    a: 'Payer clicks "Mark as Paid", then the recipient verifies in their bank/UPI app and clicks "Confirm Receipt" to settle.',
  },
  {
    q: 'Admin permissions',
    a: 'Only the trip creator (Admin badge) can add/remove members or delete a group.',
  },
  {
    q: 'Profile photo rules',
    a: 'Supports JPG, PNG, or WebP. Large photos are automatically resized and compressed to fit cleanly.',
  },
];

const POLICY_ITEMS = [
  {
    title: 'Privacy Policy',
    body: 'We only store account details, group memberships, expenses, and settlement records needed for splitting. Uploaded photos are saved locally unless synced to your backend.',
  },
  {
    title: 'Terms of Service',
    body: 'Keep group expenses accurate and confirm settlements only after receiving funds. Deleted groups cannot be recovered.',
  },
  {
    title: 'Settlement Disclaimer',
    body: 'EquiBalance tracks balances and confirmations; actual money transfers happen in your UPI or banking app.',
  },
];

function loadSavedPrefs() {
  try {
    const raw = localStorage.getItem('equibalance_settings');
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

export default function SettingsPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const { user, logout, setIsAuthenticated } = useEquiBalance();

  const [prefs, setPrefs] = useState(loadSavedPrefs);
  const [selectedSticker, setSelectedSticker] = useState(
    () =>
      localStorage.getItem('equibalance_sticker_override') ||
      user?.avatarSticker ||
      'woman-classic'
  );
  const [customPhoto, setCustomPhoto] = useState(
    () => localStorage.getItem('equibalance_photo_override') || ''
  );
  const [activeSheet, setActiveSheet] = useState(null);
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [pwMsg, setPwMsg] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const applyTheme = (isDark) => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('equibalance_theme', isDark ? 'dark' : 'light');
    window.dispatchEvent(new Event('equibalance-theme-change'));
  };

  useEffect(() => {
    applyTheme(Boolean(prefs.darkMode));
  }, [prefs.darkMode]);

  const handleToggle = (key) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (key === 'darkMode') {
        const stored = loadSavedPrefs();
        localStorage.setItem(
          'equibalance_settings',
          JSON.stringify({ ...stored, darkMode: next.darkMode })
        );
        applyTheme(next.darkMode);
      }
      return next;
    });
    setSavedMsg('');
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError('');

    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose a JPG, PNG, or WebP image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 512;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const compressed = canvas.toDataURL('image/jpeg', 0.82);
        setCustomPhoto(compressed);
        localStorage.setItem('equibalance_photo_override', compressed);
        window.dispatchEvent(new Event('equibalance-theme-change'));
        setSavedMsg('Profile photo updated across the app.');
      };
      img.onerror = () => setPhotoError('Could not read that image file.');
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setCustomPhoto('');
    setPhotoError('');
    localStorage.removeItem('equibalance_photo_override');
    window.dispatchEvent(new Event('equibalance-theme-change'));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem('equibalance_settings', JSON.stringify(prefs));
    localStorage.setItem('equibalance_sticker_override', selectedSticker);
    if (customPhoto) {
      localStorage.setItem('equibalance_photo_override', customPhoto);
    } else {
      localStorage.removeItem('equibalance_photo_override');
    }
    applyTheme(Boolean(prefs.darkMode));
    setSavedMsg('Settings saved successfully.');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    setPwMsg('');
    if (!pwForm.current || pwForm.next.length < 6) {
      setPwMsg('Enter your current password and a new password (min 6 chars).');
      return;
    }
    if (pwForm.next !== pwForm.confirm) {
      setPwMsg('New passwords do not match.');
      return;
    }
    setPwForm({ current: '', next: '', confirm: '' });
    setPwMsg(
      'Password updated locally. Connect your auth endpoint to persist on server.'
    );
  };

  const handleLogout = () => {
    if (typeof logout === 'function') logout();
    else if (typeof setIsAuthenticated === 'function') setIsAuthenticated(false);
    navigate('/login');
  };

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6 pb-8 text-[#285B66] dark:text-slate-100">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8E9A9]/75 dark:bg-amber-500/20 text-[#285B66] dark:text-amber-200 font-label text-xs font-bold px-3 py-1 mb-2">
            <Settings className="w-3.5 h-3.5" />
            <span>App Preferences</span>
          </span>
          <h1 className="font-heading text-3xl font-bold text-[#285B66] dark:text-slate-100">
            Settings
          </h1>
        </div>

        {savedMsg && (
          <div className="rounded-2xl bg-[#E3F3EC] dark:bg-emerald-950/60 border border-[#B8DCCB] dark:border-emerald-700/50 px-4 py-3 text-xs sm:text-sm font-semibold text-[#24664E] dark:text-emerald-200 flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>{savedMsg}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-5">
          {/* Account & Avatar */}
          <section className="rounded-3xl bg-[#FFFCF5] dark:bg-slate-900 text-[#285B66] dark:text-slate-100 border border-[#285B66]/12 dark:border-slate-800 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <UserAvatar user={user} email={user?.email} size="lg" />
                <div>
                  <h2 className="font-heading text-lg font-bold text-[#285B66] dark:text-slate-100 flex items-center gap-2">
                    <User className="w-4 h-4" />
                    <span>{user?.fullName || user?.name || 'User'}</span>
                  </h2>
                  <p className="text-xs text-[#285B66]/70 dark:text-slate-400">
                    {user?.email || '—'}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2.5">
                {STICKER_OPTIONS.map((sticker) => {
                  const active = !customPhoto && selectedSticker === sticker;
                  return (
                    <button
                      key={sticker}
                      type="button"
                      onClick={() => {
                        setSelectedSticker(sticker);
                        handleRemovePhoto();
                      }}
                      className={`p-1 rounded-full border-2 transition cursor-pointer ${
                        active
                          ? 'border-[#285B66] dark:border-teal-400 ring-2 ring-[#8CCED5] dark:ring-teal-500/40'
                          : 'border-transparent hover:border-[#285B66]/30 dark:hover:border-slate-600'
                      }`}
                    >
                      <AvatarSticker size="sm" stickerId={sticker} />
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#285B66] hover:bg-[#1e464f] dark:bg-teal-600 dark:hover:bg-teal-500 text-[#FFFCF5] font-label text-xs font-bold px-3.5 py-2 cursor-pointer transition"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{customPhoto ? 'Change Photo' : 'Upload Photo'}</span>
                </button>
                {customPhoto && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#F3A99A]/35 hover:bg-[#F3A99A]/55 dark:bg-rose-500/20 dark:hover:bg-rose-500/30 text-[#8A3222] dark:text-rose-200 font-label text-xs font-bold px-3 py-2 cursor-pointer transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </div>
            {photoError && (
              <p className="text-xs font-semibold text-[#8A3222] dark:text-rose-300">
                {photoError}
              </p>
            )}
          </section>

          {/* Appearance */}
          <section className="rounded-3xl bg-[#FFFCF5] dark:bg-slate-900 text-[#285B66] dark:text-slate-100 border border-[#285B66]/12 dark:border-slate-800 p-6 shadow-xs">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {prefs.darkMode ? (
                  <Moon className="w-5 h-5 text-teal-300" />
                ) : (
                  <Sun className="w-5 h-5 text-[#285B66]" />
                )}
                <div>
                  <h2 className="font-heading text-base font-bold text-[#285B66] dark:text-slate-100">
                    Dark Mode
                  </h2>
                  <p className="text-xs text-[#285B66]/70 dark:text-slate-400">
                    Instant app-wide dark theme
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={prefs.darkMode}
                onClick={() => handleToggle('darkMode')}
                className={`relative inline-flex h-7 w-12 items-center rounded-full transition cursor-pointer ${
                  prefs.darkMode ? 'bg-teal-500' : 'bg-[#285B66]/20'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    prefs.darkMode ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </section>

          {/* Expense Defaults & Notifications */}
          <section className="rounded-3xl bg-[#FFFCF5] dark:bg-slate-900 text-[#285B66] dark:text-slate-100 border border-[#285B66]/12 dark:border-slate-800 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-[#285B66] dark:text-slate-100">
              <SlidersHorizontal className="w-5 h-5" />
              <h2 className="font-heading text-lg font-bold">Expense Defaults</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <select
                value={prefs.defaultSplit}
                onChange={(e) =>
                  setPrefs((p) => ({ ...p, defaultSplit: e.target.value }))
                }
                className="rounded-2xl bg-white dark:bg-slate-800 text-[#285B66] dark:text-slate-100 border border-[#285B66]/20 dark:border-slate-700 px-4 py-2.5 text-sm outline-none focus:border-[#285B66] dark:focus:border-teal-400"
              >
                <option value="EQUAL">Equal Split</option>
                <option value="CUSTOM">Custom Amounts</option>
              </select>
              <select
                value={prefs.currency}
                onChange={(e) =>
                  setPrefs((p) => ({ ...p, currency: e.target.value }))
                }
                className="rounded-2xl bg-white dark:bg-slate-800 text-[#285B66] dark:text-slate-100 border border-[#285B66]/20 dark:border-slate-700 px-4 py-2.5 text-sm outline-none focus:border-[#285B66] dark:focus:border-teal-400"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>

            <div className="space-y-2 pt-1">
              {[
                ['notifyExpenses', 'Expense Alerts', 'Notify on new trip expenses'],
                [
                  'notifySettlements',
                  'Settlement Reminders',
                  'Alert for pending confirmations',
                ],
                [
                  'confirmBeforeDelete',
                  'Delete Confirmation',
                  'Confirm before removing a group',
                ],
              ].map(([key, title, sub]) => (
                <label
                  key={key}
                  className="flex items-center justify-between gap-4 rounded-2xl bg-white dark:bg-slate-800 text-[#285B66] dark:text-slate-100 border border-[#285B66]/10 dark:border-slate-700 px-4 py-3 cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-bold text-[#285B66] dark:text-slate-100">
                      {title}
                    </p>
                    <p className="text-xs text-[#285B66]/65 dark:text-slate-400">
                      {sub}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs[key]}
                    onChange={() => handleToggle(key)}
                    className="w-4 h-4 accent-[#285B66] dark:accent-teal-400"
                  />
                </label>
              ))}
            </div>
          </section>

          {/* Instagram-style Menu Rows */}
          <section className="rounded-3xl bg-[#FFFCF5] dark:bg-slate-900 text-[#285B66] dark:text-slate-100 border border-[#285B66]/12 dark:border-slate-800 divide-y divide-[#F4E8D3] dark:divide-slate-800 overflow-hidden shadow-xs">
            {[
              {
                id: 'privacy',
                icon: Lock,
                label: 'Privacy & Security',
                sub: 'Change password & account visibility',
              },
              {
                id: 'help',
                icon: HelpCircle,
                label: 'Help & Support',
                sub: 'FAQs & troubleshooting',
              },
              {
                id: 'policies',
                icon: FileText,
                label: 'Policies & Legal',
                sub: 'Privacy, terms & settlement notice',
              },
            ].map((row) => {
              const Icon = row.icon;
              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => setActiveSheet(row.id)}
                  className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#F4E8D3]/40 dark:hover:bg-slate-800/70 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    <Icon className="w-5 h-5 text-[#285B66]/80 dark:text-teal-300" />
                    <div>
                      <p className="text-sm font-bold text-[#285B66] dark:text-slate-100">
                        {row.label}
                      </p>
                      <p className="text-xs text-[#285B66]/65 dark:text-slate-400">
                        {row.sub}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#285B66]/60 dark:text-slate-400" />
                </button>
              );
            })}
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#F3A99A]/35 hover:bg-[#F3A99A]/55 dark:bg-rose-500/20 dark:hover:bg-rose-500/30 text-[#8A3222] dark:text-rose-200 font-label text-xs sm:text-sm font-bold px-5 py-2.5 cursor-pointer transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-2xl bg-[#285B66] hover:bg-[#1e464f] dark:bg-teal-600 dark:hover:bg-teal-500 text-[#FFFCF5] font-label text-xs sm:text-sm font-bold px-6 py-2.5 cursor-pointer transition"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Save Settings</span>
            </button>
          </div>
        </form>
      </div>

      {/* Modal Sheet for Privacy, Help, and Policies */}
      {activeSheet && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[#FFFCF5] dark:bg-slate-900 text-[#285B66] dark:text-slate-100 border border-[#285B66]/15 dark:border-slate-700 p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-xl font-bold text-[#285B66] dark:text-slate-100">
                {activeSheet === 'privacy'
                  ? 'Privacy & Security'
                  : activeSheet === 'help'
                  ? 'Help & Support'
                  : 'Policies & Legal'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveSheet(null)}
                className="w-8 h-8 rounded-full bg-[#F4E8D3] dark:bg-slate-800 text-[#285B66] dark:text-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeSheet === 'privacy' && (
              <form onSubmit={handlePasswordChange} className="space-y-3">
                <label className="flex items-center justify-between rounded-2xl bg-white dark:bg-slate-800 text-[#285B66] dark:text-slate-100 border border-[#285B66]/12 dark:border-slate-700 px-4 py-3 cursor-pointer">
                  <div>
                    <p className="text-sm font-bold text-[#285B66] dark:text-slate-100">
                      Hide Email From Non-Members
                    </p>
                    <p className="text-xs text-[#285B66]/65 dark:text-slate-400">
                      Show only your name outside groups
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(prefs.privateProfile)}
                    onChange={() => handleToggle('privateProfile')}
                    className="w-4 h-4 accent-[#285B66] dark:accent-teal-400"
                  />
                </label>

                <input
                  type="password"
                  placeholder="Current password"
                  value={pwForm.current}
                  onChange={(e) =>
                    setPwForm((p) => ({ ...p, current: e.target.value }))
                  }
                  className="w-full rounded-2xl bg-white dark:bg-slate-800 text-[#285B66] dark:text-slate-100 placeholder:text-[#285B66]/45 dark:placeholder:text-slate-400 border border-[#285B66]/20 dark:border-slate-700 px-4 py-2.5 text-sm outline-none focus:border-[#285B66] dark:focus:border-teal-400"
                />
                <input
                  type="password"
                  placeholder="New password (min 6 characters)"
                  value={pwForm.next}
                  onChange={(e) =>
                    setPwForm((p) => ({ ...p, next: e.target.value }))
                  }
                  className="w-full rounded-2xl bg-white dark:bg-slate-800 text-[#285B66] dark:text-slate-100 placeholder:text-[#285B66]/45 dark:placeholder:text-slate-400 border border-[#285B66]/20 dark:border-slate-700 px-4 py-2.5 text-sm outline-none focus:border-[#285B66] dark:focus:border-teal-400"
                />
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={pwForm.confirm}
                  onChange={(e) =>
                    setPwForm((p) => ({ ...p, confirm: e.target.value }))
                  }
                  className="w-full rounded-2xl bg-white dark:bg-slate-800 text-[#285B66] dark:text-slate-100 placeholder:text-[#285B66]/45 dark:placeholder:text-slate-400 border border-[#285B66]/20 dark:border-slate-700 px-4 py-2.5 text-sm outline-none focus:border-[#285B66] dark:focus:border-teal-400"
                />
                {pwMsg && (
                  <p className="text-xs font-semibold text-[#24664E] dark:text-emerald-300">
                    {pwMsg}
                  </p>
                )}
                <button
                  type="submit"
                  className="w-full rounded-2xl bg-[#285B66] hover:bg-[#1e464f] dark:bg-teal-600 dark:hover:bg-teal-500 text-[#FFFCF5] font-label text-sm font-bold py-2.5 cursor-pointer transition"
                >
                  Update Password
                </button>
              </form>
            )}

            {activeSheet === 'help' && (
              <div className="space-y-3">
                {HELP_ITEMS.map((item) => (
                  <div
                    key={item.q}
                    className="rounded-2xl bg-white dark:bg-slate-800 text-[#285B66] dark:text-slate-100 border border-[#285B66]/10 dark:border-slate-700 p-4"
                  >
                    <p className="text-sm font-bold text-[#285B66] dark:text-slate-100">
                      {item.q}
                    </p>
                    <p className="text-xs text-[#285B66]/75 dark:text-slate-300 mt-1 leading-relaxed">
                      {item.a}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {activeSheet === 'policies' && (
              <div className="space-y-3">
                {POLICY_ITEMS.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl bg-white dark:bg-slate-800 text-[#285B66] dark:text-slate-100 border border-[#285B66]/10 dark:border-slate-700 p-4"
                  >
                    <p className="text-sm font-bold text-[#285B66] dark:text-slate-100">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#285B66]/75 dark:text-slate-300 mt-1 leading-relaxed">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </AppLayout>
  );
}
