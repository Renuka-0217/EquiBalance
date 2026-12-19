import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus,
  Search,
  Users,
  ArrowRight,
  X,
  Compass,
  Check,
  Upload,
  Image as ImageIcon,
  Trash2,
  UserMinus,
  UserPlus,
  ChevronDown,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import UserAvatar from '../components/UserAvatar';
import AdminBadge from '../components/AdminBadge';
import {
  COVER_PRESETS,
  useEquiBalance,
  formatINR,
} from '../context/EquiBalanceContext';
import { equibalanceApi } from '../services/api';

const CATEGORIES = ['All', 'Travel', 'Food', 'Accommodation', 'Shopping'];

export default function MyGroupsPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const dropdownRef = useRef(null);

  const {
    user,
    knownUsers,
    groups,
    expenses,
    createGroup,
    deleteGroup,
    addMemberToGroup,
    removeMemberFromGroup,
    resolveMemberSticker,
    setSelectedGroupId,
  } = useEquiBalance();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [managingGroupId, setManagingGroupId] = useState(null);
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [memberActionMsg, setMemberActionMsg] = useState('');
  const [memberActionErr, setMemberActionErr] = useState('');

  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Travel');
  const [coverImage, setCoverImage] = useState(COVER_PRESETS[0].url);

  // Google-style live member dropdown state
  const [memberSearch, setMemberSearch] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [remoteUsers, setRemoteUsers] = useState([]);
  const [searchingUsers, setSearchingUsers] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);

  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const managingGroup = useMemo(
    () => groups.find((g) => String(g.id) === String(managingGroupId)) || null,
    [groups, managingGroupId]
  );

  // WhatsApp-style RBAC: only the group ADMIN (creator) can delete the group, add, or remove members
  const isGroupAdmin = (group) => {
    if (!group) return false;
    const myEmail = (user?.email || '').trim().toLowerCase();
    const myId = String(user?.userId ?? user?.id ?? '');
    const me = (group.members || []).find(
      (m) =>
        (m.email || '').trim().toLowerCase() === myEmail ||
        String(m.userId ?? m.id ?? '') === myId
    );
    if (!me) return false;
    return String(me.role || '').toUpperCase() === 'ADMIN';
  };

  const getSticker = (email, fallback) => {
    if (typeof resolveMemberSticker === 'function') {
      return resolveMemberSticker(email, fallback);
    }
    if (
      email &&
      user?.email &&
      email.trim().toLowerCase() === user.email.trim().toLowerCase()
    ) {
      return user.avatarSticker || fallback || 'woman-classic';
    }
    return fallback || 'woman-classic';
  };

  // Close autocomplete dropdown on outside click
  useEffect(() => {
    const onDocClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // Fetch signed-up users from backend whenever modal opens or search text changes
  useEffect(() => {
    if (!modalOpen) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (typeof equibalanceApi.searchUsers !== 'function') return;
      setSearchingUsers(true);
      setSearchError('');
      try {
        const res = await equibalanceApi.searchUsers(memberSearch);
        if (!cancelled && Array.isArray(res)) {
          setRemoteUsers(
            res.map((u) => ({
              id: u.id ?? u.userId ?? u.email,
              name: u.fullName || u.name || u.email,
              email: u.email,
              avatarSticker: u.avatarSticker || 'man-classic',
            }))
          );
        }
      } catch (err) {
        if (!cancelled) {
          setSearchError(err?.message || 'Failed to load users from server');
        }
      } finally {
        if (!cancelled) setSearchingUsers(false);
      }
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [modalOpen, memberSearch]);

  const filteredGroups = useMemo(() => {
    return groups.filter((g) => {
      const matchesCat =
        selectedCategory === 'All' || g.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        g.name.toLowerCase().includes(q) ||
        (g.description || '').toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [groups, searchQuery, selectedCategory]);

  // Merge backend results + local knownUsers + existing group members, ranked like Google search
  const memberSuggestions = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    const myEmail = (user?.email || '').trim().toLowerCase();

    const byEmail = new Map();
    const addCandidate = (u) => {
      if (!u?.email) return;
      const key = u.email.trim().toLowerCase();
      if (!key || key === myEmail) return;
      const prev = byEmail.get(key);
      byEmail.set(key, {
        id: u.id ?? prev?.id ?? key,
        name: u.name || prev?.name || key,
        email: u.email.trim(),
        avatarSticker: u.avatarSticker || prev?.avatarSticker || 'man-classic',
      });
    };

    for (const u of knownUsers || []) addCandidate(u);
    for (const g of groups || []) {
      for (const m of g.members || []) addCandidate(m);
    }
    for (const u of remoteUsers || []) addCandidate(u);

    const candidates = Array.from(byEmail.values());

    if (!q) {
      return candidates.sort((a, b) =>
        (a.name || '').localeCompare(b.name || '')
      );
    }

    const score = (u) => {
      const name = (u.name || '').toLowerCase();
      const email = (u.email || '').toLowerCase();
      if (name.startsWith(q)) return 0;
      if (name.split(/\s+/).some((part) => part.startsWith(q))) return 1;
      if (name.includes(q)) return 2;
      if (email.startsWith(q) || email.includes(q)) return 3;
      return -1;
    };

    return candidates
      .map((u) => ({ u, s: score(u) }))
      .filter((entry) => entry.s >= 0)
      .sort(
        (a, b) =>
          a.s - b.s || (a.u.name || '').localeCompare(b.u.name || '')
      )
      .map((entry) => entry.u);
  }, [knownUsers, groups, remoteUsers, memberSearch, user?.email]);

  const getGroupTotal = (groupId) =>
    expenses
      .filter((e) => String(e.groupId) === String(groupId))
      .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const handleOpenGroup = (groupId) => {
    setSelectedGroupId(groupId);
    navigate(`/groups/${groupId}`);
  };

  const handleDeleteGroup = async (e, group) => {
    e.stopPropagation();
    if (!isGroupAdmin(group)) return;
    const ok = window.confirm(
      `Delete "${group.name}"? This will permanently remove the group and its data from the database.`
    );
    if (!ok) return;
    try {
      await deleteGroup(group.id);
    } catch (err) {
      window.alert(err?.message || 'Could not delete group.');
    }
  };

  const openGroupMembersModal = (e, groupId) => {
    e.stopPropagation();
    setMemberActionMsg('');
    setMemberActionErr('');
    setNewMemberEmail('');
    setManagingGroupId(groupId);
  };

  const toggleMemberSelection = (member) => {
    const key = member.email.trim().toLowerCase();
    setSelectedMembers((prev) => {
      const exists = prev.some((m) => m.email.toLowerCase() === key);
      if (exists) return prev.filter((m) => m.email.toLowerCase() !== key);
      return [
        ...prev,
        {
          name: member.name || key,
          email: member.email.trim(),
          avatarSticker: member.avatarSticker || 'man-classic',
        },
      ];
    });
  };

  const removeSelectedMember = (email) => {
    const key = email.trim().toLowerCase();
    setSelectedMembers((prev) =>
      prev.filter((m) => m.email.toLowerCase() !== key)
    );
  };

  const handleQuickAddMember = () => {
    const raw = memberSearch.trim();
    if (!raw) return;

    const lower = raw.toLowerCase();
    const match = memberSuggestions.find(
      (m) =>
        m.email.toLowerCase() === lower ||
        m.name.toLowerCase() === lower ||
        m.name.toLowerCase().includes(lower) ||
        m.email.toLowerCase().includes(lower)
    );

    if (match) {
      toggleMemberSelection(match);
      setMemberSearch('');
      setDropdownOpen(false);
      setFormError('');
      return;
    }

    if (raw.includes('@')) {
      const localPart = raw.split('@')[0] || raw;
      const formattedName = localPart
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

      toggleMemberSelection({
        name: formattedName,
        email: raw,
        avatarSticker: 'man-classic',
      });
      setMemberSearch('');
      setDropdownOpen(false);
      setFormError('');
    } else {
      setFormError('Select a matching user from the dropdown or enter a valid email.');
    }
  };

  const handleGalleryUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Please select an image file from your gallery.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCoverImage(reader.result);
        setFormError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!groupName.trim()) {
      setFormError('Please enter a group or trip name.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createGroup({
        name: groupName,
        description,
        category,
        coverImage,
        memberEmails: selectedMembers.map((m) => m.email),
      });

      setGroupName('');
      setDescription('');
      setCategory('Travel');
      setCoverImage(COVER_PRESETS[0].url);
      setMemberSearch('');
      setSearchError('');
      setSelectedMembers([]);
      setDropdownOpen(false);
      setModalOpen(false);
      navigate(`/groups/${created.id}`);
    } catch (err) {
      setFormError(err?.message || 'Could not create group.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddMemberExistingGroup = async (e) => {
    e.preventDefault();
    if (!managingGroup || !isGroupAdmin(managingGroup)) return;
    setMemberActionMsg('');
    setMemberActionErr('');
    const email = newMemberEmail.trim();
    if (!email) return;
    try {
      await addMemberToGroup(managingGroup.id, email);
      setNewMemberEmail('');
      setMemberActionMsg('Member added to group.');
    } catch (err) {
      setMemberActionErr(err?.message || 'Could not add member.');
    }
  };

  const handleRemoveMemberExistingGroup = async (member) => {
    if (!managingGroup || !isGroupAdmin(managingGroup)) return;
    setMemberActionMsg('');
    setMemberActionErr('');
    try {
      await removeMemberFromGroup(managingGroup.id, member.id || member.email);
      setMemberActionMsg(`${member.name} removed from group.`);
    } catch (err) {
      setMemberActionErr(err?.message || 'Could not remove member.');
    }
  };

  return (
    <AppLayout>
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
            const creator = group.members?.[0];
            const adminMember = (group.members || []).find(
              (m) => String(m.role || '').toUpperCase() === 'ADMIN'
            );
            const admin = isGroupAdmin(group);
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
                  {admin && (
                    <button
                      type="button"
                      onClick={(e) => handleDeleteGroup(e, group)}
                      title="Delete group (Admin only)"
                      aria-label={`Delete ${group.name}`}
                      className="absolute top-3 left-3 w-8 h-8 rounded-full bg-[#FFFCF5]/95 hover:bg-[#F3A99A] text-[#8A3222] flex items-center justify-center shadow-2xs transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-heading text-xl font-bold text-[#285B66] truncate">
                        {group.name}
                      </h2>
                      <div className="flex items-center -space-x-1.5 shrink-0">
                        {(group.members || []).slice(0, 3).map((m) => (
                          <UserAvatar
                            key={m.id || m.email}
                            user={user}
                            email={m.email}
                            name={m.name}
                            stickerId={getSticker(m.email, m.avatarSticker)}
                            size="xs"
                          />
                        ))}
                        {!creator && (
                          <UserAvatar
                            user={user}
                            email={user?.email}
                            name={user?.name}
                            stickerId={user?.avatarSticker || 'woman-classic'}
                            size="xs"
                          />
                        )}
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-[#285B66]/70 mt-1 line-clamp-2">
                      {group.description}
                    </p>
                    {adminMember && (
                      <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#285B66]/75 flex-wrap">
                        <span>Created by {adminMember.name}</span>
                        <AdminBadge role="ADMIN" />
                      </p>
                    )}
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-[#F4E8D3] flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      {admin && (
                        <button
                          type="button"
                          onClick={(e) => openGroupMembersModal(e, group.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#F4E8D3]/80 hover:bg-[#F4E8D3] px-2.5 py-1 text-xs font-semibold text-[#285B66] cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => openGroupMembersModal(e, group.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#285B66]/80 hover:text-[#285B66] cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>{group.members.length}</span>
                      </button>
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

      {/* Manage Members Modal (Add/Remove visible to Admin only) */}
      {managingGroup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#193840]/45 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[#FFFCF5] border border-[#285B66]/15 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-heading text-xl font-bold text-[#285B66]">
                  {isGroupAdmin(managingGroup) ? 'Manage Members' : 'Group Members'} —{' '}
                  {managingGroup.name}
                </h2>
                <p className="text-xs text-[#285B66]/70">
                  {isGroupAdmin(managingGroup)
                    ? 'As group admin, you can add or remove members.'
                    : 'Only the group admin can add or remove members.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setManagingGroupId(null)}
                className="w-8 h-8 rounded-full bg-[#F4E8D3] flex items-center justify-center text-[#285B66] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {memberActionMsg && (
              <div className="rounded-xl bg-[#B8DCCB]/50 text-[#24664E] text-xs font-semibold px-3.5 py-2">
                {memberActionMsg}
              </div>
            )}
            {memberActionErr && (
              <div className="rounded-xl bg-[#F3A99A]/40 text-[#8A3222] text-xs font-semibold px-3.5 py-2">
                {memberActionErr}
              </div>
            )}

            {isGroupAdmin(managingGroup) && (
              <form onSubmit={handleAddMemberExistingGroup} className="flex gap-2">
                <input
                  type="email"
                  value={newMemberEmail}
                  onChange={(e) => setNewMemberEmail(e.target.value)}
                  placeholder="Member email to add..."
                  className="flex-1 rounded-xl bg-white border border-[#285B66]/20 px-3 py-2 text-xs sm:text-sm text-[#285B66] outline-none focus:border-[#285B66]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl bg-[#285B66] text-[#FFFCF5] font-label text-xs font-bold px-3.5 py-2 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </form>
            )}

            <div className="max-h-60 overflow-y-auto divide-y divide-[#F4E8D3]">
              {(managingGroup.members || []).map((m) => {
                const isSelf =
                  (m.email || '').toLowerCase() ===
                  (user?.email || '').toLowerCase();
                const isMemberAdmin =
                  String(m.role || '').toUpperCase() === 'ADMIN';
                return (
                  <div
                    key={m.id || m.email}
                    className="py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <UserAvatar
                        user={user}
                        email={m.email}
                        name={m.name}
                        stickerId={getSticker(m.email, m.avatarSticker)}
                        size="xs"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#285B66] truncate flex items-center gap-1.5 flex-wrap">
                          <span>{m.name}</span>
                          {isMemberAdmin && <AdminBadge role="ADMIN" />}
                        </p>
                        <p className="text-[11px] text-[#285B66]/65 truncate">
                          {m.email}
                        </p>
                      </div>
                    </div>

                    {isGroupAdmin(managingGroup) && !isSelf && !isMemberAdmin && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMemberExistingGroup(m)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#F3A99A]/35 hover:bg-[#F3A99A]/60 text-[#8A3222] text-xs font-bold px-2.5 py-1 cursor-pointer"
                      >
                        <UserMinus className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Create Group Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#193840]/45 backdrop-blur-xs p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-2xl rounded-3xl bg-[#FFFCF5] border border-[#285B66]/15 p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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

              {/* Google-style Live Search Dropdown + Add Button */}
              <div
                ref={dropdownRef}
                className="rounded-2xl bg-[#F4E8D3]/45 border border-[#285B66]/12 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-1.5 font-label text-xs font-bold text-[#285B66]">
                    <Users className="w-4 h-4" />
                    <span>
                      Select Members ({selectedMembers.length} selected)
                    </span>
                  </label>
                  {searchingUsers && (
                    <span className="text-[11px] text-[#285B66]/65">
                      Searching...
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#285B66]/50 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={memberSearch}
                      onFocus={() => setDropdownOpen(true)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleQuickAddMember();
                        }
                      }}
                      onChange={(e) => {
                        setMemberSearch(e.target.value);
                        setDropdownOpen(true);
                      }}
                      placeholder="Search members by name or email..."
                      className="w-full rounded-xl bg-white border border-[#285B66]/20 pl-9 pr-14 py-2 text-xs sm:text-sm text-[#285B66] outline-none focus:border-[#285B66]"
                    />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                      {memberSearch && (
                        <button
                          type="button"
                          onClick={() => {
                            setMemberSearch('');
                            setDropdownOpen(true);
                          }}
                          className="text-[#285B66]/55 hover:text-[#285B66] p-1 cursor-pointer"
                          aria-label="Clear search"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setDropdownOpen((o) => !o)}
                        className="text-[#285B66]/65 hover:text-[#285B66] p-1 cursor-pointer"
                        aria-label="Toggle members dropdown"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                    </div>

                    {dropdownOpen && (
                      <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 max-h-52 overflow-y-auto rounded-2xl bg-white border border-[#285B66]/20 shadow-xl divide-y divide-[#F4E8D3]">
                        {memberSuggestions.length === 0 ? (
                          <div className="px-3.5 py-2.5 text-xs text-[#285B66]/65">
                            {searchError
                              ? `Error: ${searchError}`
                              : memberSearch.trim()
                              ? `No signed-up users match "${memberSearch}".`
                              : 'No other signed-up users found.'}
                          </div>
                        ) : (
                          memberSuggestions.map((member) => {
                            const isSelected = selectedMembers.some(
                              (m) =>
                                m.email.toLowerCase() ===
                                member.email.toLowerCase()
                            );
                            return (
                              <button
                                key={member.email}
                                type="button"
                                onClick={() => toggleMemberSelection(member)}
                                className={`w-full px-3.5 py-2 text-left flex items-center justify-between gap-2 transition cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#B8DCCB]/35'
                                    : 'hover:bg-[#F4E8D3]/50'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <UserAvatar
                                    user={user}
                                    email={member.email}
                                    name={member.name}
                                    stickerId={getSticker(
                                      member.email,
                                      member.avatarSticker
                                    )}
                                    size="xs"
                                  />
                                  <div className="min-w-0">
                                    <p className="text-xs font-bold text-[#285B66] truncate">
                                      {member.name}
                                    </p>
                                    <p className="text-[11px] text-[#285B66]/65 truncate">
                                      {member.email}
                                    </p>
                                  </div>
                                </div>
                                <span
                                  className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 ${
                                    isSelected
                                      ? 'bg-[#285B66] border-[#285B66] text-[#FFFCF5]'
                                      : 'border-[#285B66]/30 text-transparent'
                                  }`}
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </span>
                              </button>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleQuickAddMember}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#285B66] hover:bg-[#1e464f] text-[#FFFCF5] font-label text-xs font-bold px-3.5 py-2.5 shrink-0 cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>

                {selectedMembers.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {selectedMembers.map((m) => (
                      <span
                        key={m.email}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFCF5] border border-[#285B66]/20 pl-1.5 pr-2.5 py-1 text-xs font-semibold text-[#285B66]"
                      >
                        <UserAvatar
                          user={user}
                          email={m.email}
                          name={m.name}
                          stickerId={getSticker(m.email, m.avatarSticker)}
                          size="xs"
                        />
                        <span>{m.name}</span>
                        <button
                          type="button"
                          onClick={() => removeSelectedMember(m.email)}
                          className="text-[#285B66]/60 hover:text-[#8A3222] cursor-pointer"
                          aria-label={`Remove ${m.name}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Cover Presets + Gallery Upload */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-1.5 font-label text-xs font-bold text-[#285B66]">
                    <ImageIcon className="w-4 h-4" />
                    <span>Group Cover Photo</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#F4E8D3] hover:bg-[#ead8bc] text-[#285B66] font-label text-xs font-bold px-3 py-1.5 transition cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload from Gallery</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleGalleryUpload}
                    className="hidden"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {COVER_PRESETS.map((preset) => {
                    const active = coverImage === preset.url;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setCoverImage(preset.url)}
                        className={`relative h-20 rounded-2xl overflow-hidden border-2 transition cursor-pointer ${
                          active
                            ? 'border-[#285B66] ring-2 ring-[#8CCED5]'
                            : 'border-transparent opacity-80 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={preset.url}
                          alt={preset.label}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute inset-x-0 bottom-0 bg-[#193840]/65 text-[#FFFCF5] text-[10px] font-bold py-0.5">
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
                  className="rounded-2xl bg-[#F4E8D3] text-[#285B66] font-label text-xs sm:text-sm font-bold px-5 py-2.5 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-2xl bg-[#285B66] hover:bg-[#1e464f] disabled:opacity-60 text-[#FFFCF5] font-label text-xs sm:text-sm font-bold px-6 py-2.5 cursor-pointer"
                >
                  {submitting ? 'Creating...' : 'Create Group'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AppLayout>
  );
}
