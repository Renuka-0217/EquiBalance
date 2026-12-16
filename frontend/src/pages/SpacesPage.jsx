import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus,
  Users,
  ArrowUpRight,
  FolderOpen,
  X,
  AlertCircle,
  Calendar,
  Sun,
  MapPin,
} from 'lucide-react';
import { spacesApi } from '../api/spacesApi';
import { formatShortDate, getInitials } from '../utils/formatters';

const CARD_THEMES = [
  {
    badgeBg: 'bg-[#E3EFE6]/95',
    badgeText: 'text-[#244630]',
    borderHover: 'hover:border-[#9EC4A9]',
    avatarBg: 'bg-[#E3EFE6] text-[#244630]',
    image:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80',
    vibe: 'Coastal Getaway',
  },
  {
    badgeBg: 'bg-[#EFEBF6]/95',
    badgeText: 'text-[#564675]',
    borderHover: 'hover:border-[#B9ACD3]',
    avatarBg: 'bg-[#EFEBF6] text-[#564675]',
    image:
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80',
    vibe: 'Mountain Escape',
  },
  {
    badgeBg: 'bg-[#FBF1DC]/95',
    badgeText: 'text-[#7A5416]',
    borderHover: 'hover:border-[#DEC084]',
    avatarBg: 'bg-[#FBF1DC] text-[#7A5416]',
    image:
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80',
    vibe: 'Lakeside & Leisure',
  },
  {
    badgeBg: 'bg-[#F9E7E1]/95',
    badgeText: 'text-[#8F3E26]',
    borderHover: 'hover:border-[#E2AD9B]',
    avatarBg: 'bg-[#F9E7E1] text-[#8F3E26]',
    image:
      'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=900&q=80',
    vibe: 'City & Shared Living',
  },
];

function pickSpaceTheme(space, idx) {
  const text = `${space?.name || ''} ${space?.description || ''}`.toLowerCase();
  if (text.includes('goa') || text.includes('beach') || text.includes('sea') || text.includes('varkala')) {
    return CARD_THEMES[0];
  }
  if (text.includes('manali') || text.includes('hill') || text.includes('trek') || text.includes('mountain')) {
    return CARD_THEMES[1];
  }
  if (text.includes('kerala') || text.includes('lake') || text.includes('trip') || text.includes('tour')) {
    return CARD_THEMES[2];
  }
  if (text.includes('flat') || text.includes('room') || text.includes('home') || text.includes('rent')) {
    return CARD_THEMES[3];
  }
  return CARD_THEMES[idx % CARD_THEMES.length];
}

export default function SpacesPage() {
  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchSpaces = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await spacesApi.getAllSpaces();
      setSpaces(Array.isArray(data) ? data : []);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        'Could not load your shared spaces. Make sure the Spring Boot backend is running.';
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSpaces();
  }, []);

  const handleOpenModal = () => {
    setName('');
    setDescription('');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleCreateSpace = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!name.trim()) {
      setFormError('Give your shared space a clear name (e.g., Goa Beach Trip or Flat 402).');
      return;
    }

    setCreating(true);
    try {
      const created = await spacesApi.createSpace({
        name: name.trim(),
        description: description.trim(),
      });
      setSpaces((prev) => [created, ...prev]);
      setIsModalOpen(false);
      setName('');
      setDescription('');
    } catch (err) {
      const message =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response.data : null) ||
        'Unable to create space right now.';
      setFormError(message);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="relative">
      {/* Summery Pastel Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="relative overflow-hidden rounded-[32px] bg-[#F5EFE6] border border-[#E8E0D4] p-6 sm:p-9 mb-8"
      >
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[#E3EFE6]/80 blur-2xl" />
        <div className="pointer-events-none absolute right-1/3 -bottom-16 h-48 w-48 rounded-full bg-[#FBF1DC]/80 blur-2xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FDFBF7] border border-[#E8E0D4] px-3.5 py-1 text-xs font-semibold text-[#5A534B] mb-3">
              <Sun className="w-3.5 h-3.5 text-[#D49A3A]" />
              <span>EquiBalance : Automated Balance Computation and Expense Allocation System</span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl text-[#2B2826]">
              Your Shared Trip & Living Spaces
            </h1>
            <p className="text-sm text-[#6E675F] mt-1.5 max-w-xl leading-relaxed">
              Every postcard below represents a shared tab—open any space to allocate bills,
              inspect automated net balances, and settle up calmly.
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={handleOpenModal}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#4A7C59] hover:bg-[#3D684A] text-[#FDFBF7] font-semibold text-sm px-5 py-3.5 shadow-[0_10px_24px_-10px_rgba(74,124,89,0.55)] transition cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>New Trip / Space</span>
          </motion.button>
        </div>
      </motion.div>

      {loadError && (
        <div
          role="alert"
          className="mb-6 flex items-center justify-between gap-4 rounded-2xl bg-[#F9E7E1] border border-[#EBC5B8] px-4 py-3.5 text-sm text-[#8F3E26]"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#C86D51]" />
            <span>{loadError}</span>
          </div>
          <button
            type="button"
            onClick={fetchSpaces}
            className="text-xs font-semibold underline underline-offset-4 hover:text-[#682916] cursor-pointer shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-72 rounded-3xl bg-[#F5EFE6]/70 border border-[#E8E0D4] overflow-hidden animate-pulse"
            >
              <div className="h-36 bg-[#E8E0D4]" />
              <div className="p-6 space-y-3">
                <div className="h-6 w-2/3 rounded-xl bg-[#E8E0D4]" />
                <div className="h-4 w-full rounded-lg bg-[#E8E0D4]" />
              </div>
            </div>
          ))}
        </div>
      ) : spaces.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-3xl bg-[#F5EFE6]/80 border border-[#E8E0D4] overflow-hidden max-w-xl mx-auto shadow-xs"
        >
          <div className="h-44 overflow-hidden relative">
            <img
              src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80"
              alt="Sunlit beach shoreline"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2B2826]/40 to-transparent" />
          </div>
          <div className="px-6 py-8 text-center">
            <div className="w-11 h-11 rounded-2xl bg-[#E3EFE6] border border-[#C6DEC9] flex items-center justify-center mx-auto mb-3">
              <FolderOpen className="w-5 h-5 text-[#4A7C59]" />
            </div>
            <h2 className="font-editorial text-2xl text-[#2B2826] mb-2">
              Start your first shared adventure
            </h2>
            <p className="text-sm text-[#6E675F] leading-relaxed mb-6">
              Create a space for a beach holiday, mountain road trip, or shared apartment to
              track splits automatically.
            </p>
            <button
              type="button"
              onClick={handleOpenModal}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#4A7C59] hover:bg-[#3D684A] text-[#FDFBF7] font-semibold text-sm px-5 py-3 shadow-sm transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Your First Space</span>
            </button>
          </div>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {spaces.map((space, idx) => {
            const theme = pickSpaceTheme(space, idx);
            const members = Array.isArray(space.members) ? space.members : [];
            const memberCount = space.memberCount ?? members.length;

            return (
              <motion.div
                key={space.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: idx * 0.07 }}
                whileHover={{ y: -6, transition: { duration: 0.22 } }}
              >
                <Link
                  to={`/spaces/${space.id}`}
                  className={`group rounded-3xl bg-[#FDFBF7] border border-[#E8E0D4] ${theme.borderHover} overflow-hidden flex flex-col justify-between h-full transition shadow-[0_10px_28px_-18px_rgba(43,40,38,0.22)]`}
                >
                  <div>
                    <div className="relative h-40 overflow-hidden bg-[#E8E0D4]">
                      <img
                        src={theme.image}
                        alt={space.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#2B2826]/45 via-transparent to-transparent" />

                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold backdrop-blur-xs ${theme.badgeBg} ${theme.badgeText}`}
                        >
                          <Users className="w-3.5 h-3.5" />
                          <span>
                            {memberCount} {memberCount === 1 ? 'member' : 'members'}
                          </span>
                        </span>

                        <span className="w-8 h-8 rounded-full bg-[#FDFBF7]/90 flex items-center justify-center text-[#2B2826] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition">
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </div>

                      <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 text-[11px] font-medium text-[#FDFBF7]/95">
                        <MapPin className="w-3 h-3" />
                        <span>{theme.vibe}</span>
                      </span>
                    </div>

                    <div className="p-5">
                      <h2 className="font-editorial text-2xl text-[#2B2826] mb-1.5 line-clamp-1">
                        {space.name}
                      </h2>

                      <p className="text-sm text-[#6E675F] line-clamp-2 min-h-[40px]">
                        {space.description ||
                          'Shared expense space with automated net balance tracking.'}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3.5 border-t border-[#F0E9DD] flex items-center justify-between gap-2">
                    <div className="flex -space-x-2">
                      {members.slice(0, 4).map((member, mIdx) => (
                        <div
                          key={member.id ?? member.userId ?? mIdx}
                          title={member.fullName || member.email}
                          className={`w-7 h-7 rounded-full border-2 border-[#FDFBF7] text-[10px] font-bold flex items-center justify-center ${theme.avatarBg}`}
                        >
                          {getInitials(member.fullName || member.email)}
                        </div>
                      ))}
                    </div>

                    {space.createdAt && (
                      <span className="inline-flex items-center gap-1 text-xs text-[#6E675F]">
                        <Calendar className="w-3 h-3" />
                        <span>{formatShortDate(space.createdAt)}</span>
                      </span>
                    )}
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2826]/35 backdrop-blur-xs px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-md rounded-3xl bg-[#FDFBF7] border border-[#E8E0D4] p-6 sm:p-7 shadow-xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-editorial text-2xl text-[#2B2826]">Create a New Space</h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F5EFE6] hover:bg-[#E8E0D4] flex items-center justify-center text-[#6E675F] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-[#6E675F] mb-5">
              You will be added as the initial member automatically. You can invite others right
              after creating it.
            </p>

            {formError && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-2xl bg-[#F9E7E1] border border-[#EBC5B8] px-3.5 py-2.5 text-xs text-[#8F3E26]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-[#C86D51]" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateSpace} className="space-y-4">
              <div>
                <label
                  htmlFor="space-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#5A534B] mb-1.5"
                >
                  Space Name
                </label>
                <input
                  id="space-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Goa Beach Weekend, Apartment 3B"
                  className="w-full rounded-2xl bg-[#F5EFE6]/70 border border-[#DFD6C7] px-4 py-3 text-sm text-[#2B2826] placeholder:text-[#9C948A] focus:outline-none focus:border-[#4A7C59] focus:ring-2 focus:ring-[#4A7C59]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="space-description"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#5A534B] mb-1.5"
                >
                  Description <span className="font-normal text-[#9C948A]">(Optional)</span>
                </label>
                <textarea
                  id="space-description"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short note on what expenses belong here..."
                  className="w-full rounded-2xl bg-[#F5EFE6]/70 border border-[#DFD6C7] px-4 py-3 text-sm text-[#2B2826] placeholder:text-[#9C948A] focus:outline-none focus:border-[#4A7C59] focus:ring-2 focus:ring-[#4A7C59]/20 resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-2xl border border-[#E8E0D4] bg-[#FDFBF7] hover:bg-[#F5EFE6] px-4 py-2.5 text-sm font-semibold text-[#6E675F] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="rounded-2xl bg-[#4A7C59] hover:bg-[#3D684A] disabled:opacity-60 text-[#FDFBF7] px-5 py-2.5 text-sm font-semibold shadow-sm cursor-pointer"
                >
                  {creating ? 'Creating...' : 'Create Space'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
