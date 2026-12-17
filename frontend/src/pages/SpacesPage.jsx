import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus,
  Users,
  ArrowUpRight,
  FolderOpen,
  X,
  AlertCircle,
  Wallet,
  ArrowDown,
  ArrowUp,
} from 'lucide-react';
import { spacesApi } from '../api/spacesApi';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, getInitials } from '../utils/formatters';

const CARD_THEMES = [
  {
    category: 'Trips',
    image:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80',
    avatarBg: 'bg-[#E2F2EB] text-[#1D6872]',
  },
  {
    category: 'Trips',
    image:
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80',
    avatarBg: 'bg-[#EFEAF8] text-[#5B4882]',
  },
  {
    category: 'Roommates',
    image:
      'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=900&q=80',
    avatarBg: 'bg-[#FFF0D4] text-[#8F5B12]',
  },
  {
    category: 'Friends',
    image:
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80',
    avatarBg: 'bg-[#FDE6DF] text-[#9A3E2B]',
  },
];

function classifySpace(space, idx) {
  const text = `${space?.name || ''} ${space?.description || ''}`.toLowerCase();
  if (text.includes('room') || text.includes('flat') || text.includes('rent') || text.includes('home')) {
    return CARD_THEMES[2];
  }
  if (text.includes('friend') || text.includes('college') || text.includes('squad')) {
    return CARD_THEMES[3];
  }
  if (text.includes('kashmir') || text.includes('manali') || text.includes('mountain')) {
    return CARD_THEMES[1];
  }
  return CARD_THEMES[idx % CARD_THEMES.length];
}

export default function SpacesPage() {
  const { user } = useAuth();
  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [filter, setFilter] = useState('All');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [creating, setCreating] = useState(false);

  const firstName = (user?.fullName || user?.email || 'Friend').split(' ')[0];

  const fetchSpaces = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await spacesApi.getAllSpaces();
      setSpaces(Array.isArray(data) ? data : []);
    } catch (err) {
      setLoadError(
        err.response?.data?.message ||
          'Could not load your groups. Make sure the Spring Boot backend is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSpaces();
  }, []);

  const enrichedSpaces = useMemo(
    () =>
      spaces.map((s, idx) => ({
        ...s,
        _theme: classifySpace(s, idx),
      })),
    [spaces]
  );

  const filteredSpaces =
    filter === 'All'
      ? enrichedSpaces
      : enrichedSpaces.filter((s) => s._theme.category === filter);

  const handleCreateSpace = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!name.trim()) {
      setFormError('Give your group a name (e.g., Goa Trip, Roomies, College Friends).');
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
      setFormError(
        err.response?.data?.message || 'Unable to create group right now.'
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-7">
      {/* Sunlit Beach Greeting Banner */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative rounded-[30px] overflow-hidden border border-[#E6DEC8] shadow-sm min-h-[170px] flex flex-col justify-end p-6 sm:p-8"
      >
        <img
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80"
          alt="Sunny coastal sunrise"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, rgba(253,251,247,0.92) 0%, rgba(253,251,247,0.72) 55%, rgba(253,251,247,0.18) 100%)',
          }}
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-extrabold text-[#162C35]">
              Hello {firstName}! 👋
            </h1>
            <p className="text-sm sm:text-base text-[#394B52] mt-1 font-medium">
              Another trip, another reason to split effortlessly.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setName('');
              setDescription('');
              setFormError('');
              setIsModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#1D6872] hover:bg-[#155058] text-[#FDFBF7] text-sm font-semibold px-5 py-3 shadow-md transition cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Create Group</span>
          </button>
        </div>
      </motion.div>

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-3xl bg-[#E8F4F8] border border-[#CBE4ED] p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#2B6273]">
              Total Groups
            </span>
            <p className="font-editorial text-3xl text-[#162C35] mt-1">{spaces.length}</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#FDFBF7] flex items-center justify-center text-[#1D6872] shadow-2xs">
            <Wallet className="w-5 h-5" />
          </div>
        </div>

        <div className="rounded-3xl bg-[#FDE6DF] border border-[#F2CBC0] p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#9A3E2B]">
              You Owe
            </span>
            <p className="font-editorial text-3xl text-[#9A3E2B] mt-1">{formatCurrency(0)}</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#FDFBF7] flex items-center justify-center text-[#D86A53] shadow-2xs">
            <ArrowDown className="w-5 h-5" />
          </div>
        </div>

        <div className="rounded-3xl bg-[#E2F2EB] border border-[#C2E2D4] p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#24664E]">
              Others Owe You
            </span>
            <p className="font-editorial text-3xl text-[#24664E] mt-1">{formatCurrency(0)}</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#FDFBF7] flex items-center justify-center text-[#2D7A5E] shadow-2xs">
            <ArrowUp className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Trips', 'Friends', 'Roommates'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                filter === tab
                  ? 'bg-[#1D6872] text-[#FDFBF7] shadow-2xs'
                  : 'bg-[#FDFBF7] text-[#4D5F66] border border-[#E6DEC8] hover:bg-[#F5EFE4]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <span className="text-xs font-semibold text-[#5C6E76]">
          Showing {filteredSpaces.length} {filteredSpaces.length === 1 ? 'group' : 'groups'}
        </span>
      </div>

      {loadError && (
        <div className="flex items-center gap-2.5 rounded-2xl bg-[#FDE6DF] border border-[#EABFB2] px-4 py-3 text-sm text-[#9A3E2B]">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{loadError}</span>
        </div>
      )}

      {/* Groups Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded-3xl bg-[#FDFBF7] border border-[#E6DEC8] animate-pulse" />
          ))}
        </div>
      ) : filteredSpaces.length === 0 ? (
        <div className="rounded-3xl bg-[#FDFBF7] border border-[#E6DEC8] p-10 text-center max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-[#E2F2EB] flex items-center justify-center mx-auto mb-3 text-[#1D6872]">
            <FolderOpen className="w-6 h-6" />
          </div>
          <h2 className="font-editorial text-2xl text-[#1E2D35] mb-1">No groups here yet</h2>
          <p className="text-sm text-[#5C6E76] mb-5">
            Create your first trip or roommate group to start splitting expenses effortlessly.
          </p>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#1D6872] text-[#FDFBF7] text-sm font-semibold px-5 py-2.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Group</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSpaces.map((space, idx) => {
            const members = Array.isArray(space.members) ? space.members : [];
            const memberCount = space.memberCount ?? members.length;

            return (
              <motion.div
                key={space.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                whileHover={{ y: -6 }}
              >
                <Link
                  to={`/spaces/${space.id}`}
                  className="group block rounded-3xl bg-[#FDFBF7] border border-[#E6DEC8] overflow-hidden shadow-xs hover:shadow-md transition"
                >
                  <div className="relative h-36 overflow-hidden">
                    <img
                      src={space._theme.image}
                      alt={space.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 rounded-full bg-[#FDFBF7]/90 px-2.5 py-0.5 text-[11px] font-bold text-[#1E2D35]">
                      {space._theme.category}
                    </span>
                    <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#FDFBF7]/90 flex items-center justify-center text-[#1E2D35]">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>

                  <div className="p-5">
                    <h3 className="font-editorial text-xl text-[#1E2D35] truncate">{space.name}</h3>
                    <p className="text-xs text-[#5C6E76] mt-1 line-clamp-1">
                      {space.description || 'Shared expenses & smart settlements'}
                    </p>

                    <div className="mt-4 pt-3 border-t border-[#F2ECE0] flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-2">
                          {members.slice(0, 3).map((m, mIdx) => (
                            <div
                              key={m.id ?? m.userId ?? mIdx}
                              className={`w-6 h-6 rounded-full border-2 border-[#FDFBF7] text-[10px] font-bold flex items-center justify-center ${space._theme.avatarBg}`}
                            >
                              {getInitials(m.fullName || m.email)}
                            </div>
                          ))}
                        </div>
                        <span className="text-xs font-medium text-[#5C6E76] inline-flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {memberCount}
                        </span>
                      </div>
                      <span className="rounded-full bg-[#E2F2EB] text-[#24664E] text-[11px] font-bold px-2.5 py-0.5">
                        Active
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Create Group Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#162C35]/40 backdrop-blur-xs px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-3xl bg-[#FDFBF7] border border-[#E6DEC8] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-editorial text-2xl text-[#1E2D35]">Create a Group</h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F5EFE4] flex items-center justify-center text-[#4D5F66] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 rounded-2xl bg-[#FDE6DF] border border-[#EABFB2] px-3.5 py-2.5 text-xs text-[#9A3E2B]">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateSpace} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4D5F66] mb-1">
                  Group Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Goa Trip, Roomies, College Friends"
                  className="w-full rounded-2xl bg-[#F5EFE4]/70 border border-[#DFD5C3] px-4 py-3 text-sm text-[#1E2D35] focus:outline-none focus:border-[#1D6872]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4D5F66] mb-1">
                  Description (Optional)
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short note about this trip or group"
                  className="w-full rounded-2xl bg-[#F5EFE4]/70 border border-[#DFD5C3] px-4 py-3 text-sm text-[#1E2D35] focus:outline-none focus:border-[#1D6872] resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-2xl border border-[#E6DEC8] px-4 py-2.5 text-sm font-semibold text-[#4D5F66] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="rounded-2xl bg-[#1D6872] hover:bg-[#155058] text-[#FDFBF7] px-5 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {creating ? 'Creating...' : 'Create Group'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
