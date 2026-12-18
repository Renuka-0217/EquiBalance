import { useMemo, useRef, useState } from 'react';
import { X, Search, Upload, Check, Users, Image as ImageIcon } from 'lucide-react';
import AvatarSticker from './AvatarSticker';
import { COVER_PRESETS, useEquiBalance } from '../context/EquiBalanceContext';

const CATEGORIES = ['Travel', 'Food', 'Accommodation', 'Shopping'];

export default function CreateGroupModal({ open, onClose, onCreated }) {
  const { user, knownUsers, createGroup } = useEquiBalance();
  const fileInputRef = useRef(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Travel');
  const [coverImage, setCoverImage] = useState(COVER_PRESETS[0].url);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEmails, setSelectedEmails] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const selectableMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return (knownUsers || [])
      .filter((u) => u.email && u.email.toLowerCase() !== user?.email?.toLowerCase())
      .filter(
        (u) =>
          !q ||
          (u.name || '').toLowerCase().includes(q) ||
          (u.email || '').toLowerCase().includes(q)
      );
  }, [knownUsers, searchQuery, user?.email]);

  if (!open) return null;

  const toggleMember = (email) => {
    setSelectedEmails((prev) =>
      prev.includes(email) ? prev.filter((e) => e !== email) : [...prev, email]
    );
  };

  const handleGalleryUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file from your gallery.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCoverImage(reader.result);
        setError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Please enter a group name.');
      return;
    }
    setSubmitting(true);
    try {
      const created = await createGroup({
        name: name.trim(),
        description: description.trim(),
        category,
        coverImage,
        memberEmails: selectedEmails,
      });
      setName('');
      setDescription('');
      setSelectedEmails([]);
      setSearchQuery('');
      onCreated?.(created);
      onClose?.();
    } catch (err) {
      setError(err?.message || 'Could not create group.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#193840]/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-3xl bg-[#FFFCF5] border border-[#285B66]/15 p-6 shadow-2xl space-y-5 my-auto max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-heading text-2xl font-bold text-[#285B66]">
              Create New Group
            </h3>
            <p className="text-xs text-[#285B66]/70">
              Select members by name and choose or upload a cover photo.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#F4E8D3] flex items-center justify-center text-[#285B66] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="rounded-2xl bg-[#F3A99A]/35 border border-[#E07A67]/50 px-4 py-2.5 text-xs font-semibold text-[#8A3222]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block font-label text-xs font-bold text-[#285B66] mb-1">
                Group Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Goa trip"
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
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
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
              placeholder="Short trip note..."
              className="w-full rounded-2xl bg-white border border-[#285B66]/20 px-4 py-2.5 text-sm text-[#285B66] outline-none focus:border-[#285B66]"
            />
          </div>

          {/* Search & Select Members */}
          <div className="rounded-2xl bg-[#F4E8D3]/45 border border-[#285B66]/12 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 font-label text-xs font-bold text-[#285B66]">
                <Users className="w-4 h-4" />
                <span>Select Members ({selectedEmails.length} selected)</span>
              </label>
              <span className="text-[11px] text-[#285B66]/65">
                You ({user?.name}) are included automatically
              </span>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[#285B66]/50 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search members by name..."
                className="w-full rounded-xl bg-white border border-[#285B66]/20 pl-9 pr-3 py-2 text-xs sm:text-sm text-[#285B66] outline-none focus:border-[#285B66]"
              />
            </div>

            <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
              {selectableMembers.length === 0 ? (
                <p className="text-xs text-[#285B66]/65 py-2">
                  No matching accounts found yet. Accounts that log in on this browser appear here automatically.
                </p>
              ) : (
                selectableMembers.map((member) => {
                  const checked = selectedEmails.includes(member.email);
                  return (
                    <button
                      key={member.email}
                      type="button"
                      onClick={() => toggleMember(member.email)}
                      className={`w-full flex items-center justify-between rounded-xl px-3 py-2 border text-left transition cursor-pointer ${
                        checked
                          ? 'bg-[#285B66] text-[#FFFCF5] border-[#285B66]'
                          : 'bg-white text-[#285B66] border-[#285B66]/12 hover:bg-[#FFFCF5]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <AvatarSticker size="xs" stickerId={member.avatarSticker} />
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{member.name}</p>
                          <p
                            className={`text-[11px] truncate ${
                              checked ? 'text-[#FFFCF5]/80' : 'text-[#285B66]/65'
                            }`}
                          >
                            {member.email}
                          </p>
                        </div>
                      </div>
                      {checked && <Check className="w-4 h-4 shrink-0" />}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Cover Photo Picker + Gallery Upload */}
          <div className="rounded-2xl bg-[#F4E8D3]/45 border border-[#285B66]/12 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-1.5 font-label text-xs font-bold text-[#285B66]">
                <ImageIcon className="w-4 h-4" />
                <span>Cover Photo</span>
              </label>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#285B66] hover:bg-[#1d454e] text-[#FFFCF5] font-label text-xs font-bold px-3 py-1.5 cursor-pointer"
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
                const selected = coverImage === preset.url;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setCoverImage(preset.url)}
                    className={`group relative h-20 rounded-xl overflow-hidden border-2 transition cursor-pointer ${
                      selected
                        ? 'border-[#285B66] ring-2 ring-[#8CCED5]'
                        : 'border-transparent opacity-85 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={preset.url}
                      alt={preset.label}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-[#193840]/65 text-[#FFFCF5] text-[10px] font-bold px-1.5 py-0.5 truncate">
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
              onClick={onClose}
              className="rounded-2xl bg-[#F4E8D3] text-[#285B66] font-label text-xs sm:text-sm font-bold px-5 py-2.5 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-2xl bg-[#285B66] hover:bg-[#1d454e] disabled:opacity-60 text-[#FFFCF5] font-label text-xs sm:text-sm font-bold px-6 py-2.5 cursor-pointer"
            >
              {submitting ? 'Creating...' : 'Create Group'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
