import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus,
  Search,
  Users,
  ArrowRight,
  X,
  Compass,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useEquiBalance, formatINR } from '../context/EquiBalanceContext';

const COVER_PRESETS = [
  {
    label: 'Goa Beach',
    url: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=80',
  },
  {
    label: 'Turquoise Waves',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80',
  },
  {
    label: 'Coastal Villa',
    url: 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=1000&q=80',
  },
];

const CATEGORIES = ['All', 'Travel', 'Food', 'Accommodation', 'Shopping'];

export default function MyGroupsPage() {
  const navigate = useNavigate();
  const {
    groups,
    expenses,
    createGroup,
    setSelectedGroupId,
  } = useEquiBalance();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  // Create group form state
  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Travel');
  const [coverImage, setCoverImage] = useState(COVER_PRESETS[0].url);
  const [membersInput, setMembersInput] = useState('Renuka, Diya, Meera');
  const [formError, setFormError] = useState('');

  const filteredGroups = useMemo(() => {
    return groups.filter((g) => {
      const matchesCat =
        selectedCategory === 'All' || g.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        g.name.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [groups, searchQuery, selectedCategory]);

  const getGroupTotal = (groupId) =>
    expenses
      .filter((e) => e.groupId === groupId)
      .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const handleOpenGroup = (groupId) => {
    setSelectedGroupId(groupId);
    navigate(`/groups/${groupId}`);
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!groupName.trim()) {
      setFormError('Please enter a group or trip name.');
      return;
    }

    const memberNames = membersInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (memberNames.length === 0) {
      setFormError('Please enter at least one member name.');
      return;
    }

    const created = createGroup({
      name: groupName,
      description,
      category,
      coverImage,
      memberNames,
    });

    setGroupName('');
    setDescription('');
    setCategory('Travel');
    setCoverImage(COVER_PRESETS[0].url);
    setMembersInput('Renuka, Diya, Meera');
    setModalOpen(false);
    navigate(`/groups/${created.id}`);
  };

  return (
    <AppLayout>
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#285B66]">
            My Groups
          </h1>
          <p className="text-sm text-[#285B66]/75 mt-1">
            Your trips, squads &amp; shared memories.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#285B66] hover:bg-[#1e464f] text-[#FFFCF5] font-label text-xs sm:text-sm font-bold px-5 py-3 shadow-sm transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Group</span>
        </button>
      </div>

      {/* Search & Category Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-7">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#285B66]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search groups..."
            className="w-full rounded-2xl bg-[#FFFCF5] border border-[#285B66]/15 pl-10 pr-4 py-2.5 text-sm text-[#285B66] outline-none focus:border-[#285B66] focus:ring-2 focus:ring-[#8CCED5]/40 transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-1.5 font-label text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-[#285B66] text-[#FFFCF5]'
                    : 'bg-[#FFFCF5] text-[#285B66]/80 border border-[#285B66]/12 hover:bg-[#F4E8D3]/60'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Group Scrapbook Cards */}
      {filteredGroups.length === 0 ? (
        <div className="rounded-3xl bg-[#FFFCF5] border border-[#285B66]/12 p-10 text-center shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-[#F8E9A9]/70 text-[#285B66] flex items-center justify-center mx-auto mb-3">
            <Compass className="w-6 h-6" />
          </div>
          <h2 className="font-heading text-xl font-bold text-[#285B66]">
            No matching groups found
          </h2>
          <p className="text-sm text-[#285B66]/70 mt-1 max-w-md mx-auto">
            Try clearing your search filter or create a new group for your next trip.
          </p>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-[#285B66] text-[#FFFCF5] font-label text-xs font-bold px-5 py-2.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Group</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGroups.map((group, idx) => {
            const total = getGroupTotal(group.id);
            return (
              <motion.article
                key={group.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ y: -5 }}
                onClick={() => handleOpenGroup(group.id)}
                className="group rounded-3xl overflow-hidden bg-[#FFFCF5] border border-[#285B66]/12 shadow-xs hover:shadow-lg transition cursor-pointer flex flex-col"
              >
                <div className="relative h-40 w-full overflow-hidden">
                  <img
                    src={group.coverImage}
                    alt={group.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <span className="absolute top-3 right-3 rounded-full bg-[#FFFCF5]/95 text-[#285B66] font-label text-[11px] font-bold px-3 py-1 shadow-2xs">
                    {group.category}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h2 className="font-heading text-xl font-bold text-[#285B66]">
                      {group.name}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#285B66]/70 mt-1 line-clamp-2">
                      {group.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-[#F4E8D3] flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#285B66]/75">
                      <Users className="w-3.5 h-3.5" />
                      <span>{group.members.length} members</span>
                    </div>

                    <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#B8DCCB]/45 px-3 py-1 font-heading text-sm font-bold text-[#285B66]">
                      <span>{formatINR(total)}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Create Group Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#193840]/45 backdrop-blur-xs p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg rounded-3xl bg-[#FFFCF5] border border-[#285B66]/15 p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading text-2xl font-bold text-[#285B66]">
                Create New Group
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F4E8D3] flex items-center justify-center text-[#285B66] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 rounded-2xl bg-[#F3A99A]/35 border border-[#E07A67]/50 px-4 py-2.5 text-xs font-semibold text-[#8A3222]">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block font-label text-xs font-bold text-[#285B66] mb-1">
                  Group / Trip Name *
                </label>
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="e.g., South Goa Sunset Trip"
                  className="w-full rounded-2xl bg-white border border-[#285B66]/20 px-4 py-2.5 text-sm text-[#285B66] outline-none focus:border-[#285B66]"
                />
              </div>

              <div>
                <label className="block font-label text-xs font-bold text-[#285B66] mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Beach shacks, stays, cabs & group snacks"
                  className="w-full rounded-2xl bg-white border border-[#285B66]/20 px-4 py-2.5 text-sm text-[#285B66] outline-none focus:border-[#285B66]"
                />
              </div>

              <div>
                <label className="block font-label text-xs font-bold text-[#285B66] mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-2xl bg-white border border-[#285B66]/20 px-4 py-2.5 text-sm text-[#285B66] outline-none focus:border-[#285B66]"
                >
                  {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-label text-xs font-bold text-[#285B66] mb-1">
                  Members (comma-separated) *
                </label>
                <input
                  type="text"
                  value={membersInput}
                  onChange={(e) => setMembersInput(e.target.value)}
                  placeholder="Renuka, Diya, Meera"
                  className="w-full rounded-2xl bg-white border border-[#285B66]/20 px-4 py-2.5 text-sm text-[#285B66] outline-none focus:border-[#285B66]"
                />
              </div>

              <div>
                <label className="block font-label text-xs font-bold text-[#285B66] mb-1.5">
                  Coastal Cover Photo
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {COVER_PRESETS.map((preset) => {
                    const selected = coverImage === preset.url;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setCoverImage(preset.url)}
                        className={`rounded-2xl overflow-hidden border-2 text-left transition cursor-pointer ${
                          selected
                            ? 'border-[#285B66] ring-2 ring-[#8CCED5]'
                            : 'border-transparent opacity-80 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={preset.url}
                          alt={preset.label}
                          className="w-full h-16 object-cover"
                        />
                        <span className="block px-2 py-1 text-[11px] font-label font-bold text-[#285B66] bg-[#F4E8D3]/60 truncate">
                          {preset.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-2xl bg-[#F4E8D3] text-[#285B66] font-label text-xs font-bold px-4 py-2.5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-2xl bg-[#285B66] hover:bg-[#1e464f] text-[#FFFCF5] font-label text-xs font-bold px-5 py-2.5 cursor-pointer"
                >
                  Save Group
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AppLayout>
  );
}
