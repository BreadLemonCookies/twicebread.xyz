import {useState} from 'react';
import {Heart, MessageSquareReply, Pin, Send, ShieldCheck, Trash2} from 'lucide-react';
import {GUESTBOOK_CONSTRAINTS} from '../firebase';
import type {GuestbookNote, GuestbookSettings} from '../types/profile';

interface AboutAndWallProps {
  notes: GuestbookNote[];
  loading: boolean;
  errorMessage: string | null;
  settings: GuestbookSettings;
  isAdmin: boolean;
  likedNoteIds: Record<string, boolean>;
  onOpenAdmin: () => void;
  onAddNote: (authorHandle: string, message: string) => Promise<boolean>;
  onToggleLike: (note: GuestbookNote) => Promise<boolean>;
  onReplyToNote: (noteId: string, replyText: string) => Promise<boolean>;
  onTogglePin: (noteId: string, nextPinned: boolean) => Promise<boolean>;
  onDeleteNote: (noteId: string) => Promise<boolean>;
}

export function GalleryAndWall({
  notes,
  loading,
  errorMessage,
  settings,
  isAdmin,
  likedNoteIds,
  onOpenAdmin,
  onAddNote,
  onToggleLike,
  onReplyToNote,
  onTogglePin,
  onDeleteNote,
}: AboutAndWallProps) {
  const [author, setAuthor] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const sortedNotes = [...notes].sort(
    (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)),
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || (!settings.postingOpen && !isAdmin)) return;
    const cleanMsg = message.trim().slice(0, GUESTBOOK_CONSTRAINTS.messageMaxLength);
    if (!cleanMsg) return;
    const cleanAuthor = (author.trim() || 'visitor').slice(
      0,
      GUESTBOOK_CONSTRAINTS.handleMaxLength,
    );

    setSubmitting(true);
    try {
      const ok = await onAddNote(cleanAuthor, cleanMsg);
      if (ok) {
        setAuthor('');
        setMessage('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const openReplyBox = (note: GuestbookNote) => {
    setConfirmDeleteId(null);
    if (replyingId === note.id) {
      setReplyingId(null);
      setReplyDraft('');
      return;
    }
    setReplyingId(note.id);
    setReplyDraft(note.adminReply || '');
  };

  const handleSaveReply = async (e: React.FormEvent, noteId: string) => {
    e.preventDefault();
    if (busyId) return;
    const cleaned = replyDraft.trim().slice(0, GUESTBOOK_CONSTRAINTS.replyMaxLength);
    setBusyId(noteId);
    try {
      const ok = await onReplyToNote(noteId, cleaned);
      if (ok) {
        setReplyingId(null);
        setReplyDraft('');
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleClearReply = async (noteId: string) => {
    if (busyId) return;
    setBusyId(noteId);
    try {
      const ok = await onReplyToNote(noteId, '');
      if (ok) {
        setReplyingId(null);
        setReplyDraft('');
      }
    } finally {
      setBusyId(null);
    }
  };

  const handlePinClick = async (note: GuestbookNote) => {
    if (busyId) return;
    setBusyId(note.id);
    try {
      await onTogglePin(note.id, !note.pinned);
    } finally {
      setBusyId(null);
    }
  };

  const handleLikeClick = async (note: GuestbookNote) => {
    if (busyId) return;
    setBusyId(note.id);
    try {
      await onToggleLike(note);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async (noteId: string) => {
    if (busyId) return;
    setBusyId(noteId);
    try {
      const ok = await onDeleteNote(noteId);
      if (ok) setConfirmDeleteId(null);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section id="about" className="py-12 sm:py-16">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Bio Card matching Discord profile bio */}
        <div className="lg:col-span-6 rounded-2xl border border-white/[0.12] bg-[#0a0a0e]/82 backdrop-blur-xl p-6 sm:p-8 shadow-xl">
          <p className="text-xs font-semibold text-[#f4f3ef]">Bio</p>
          <p className="mt-4 text-lg font-medium text-[#f4f3ef]">Server Executive</p>

          <ul className="mt-3 space-y-2.5">
            <li>
              <a
                href="https://discord.gg/gvraa"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 text-[15px] text-[#7aa8ff] hover:text-[#a2c3ff] hover:underline transition-colors"
              >
                <span className="text-[#f4f3ef] text-xs" aria-hidden="true">
                  ▸
                </span>
                <span>https://discord.gg/gvraa</span>
              </a>
            </li>
            <li>
              <a
                href="https://discord.gg/gvf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 text-[15px] text-[#7aa8ff] hover:text-[#a2c3ff] hover:underline transition-colors"
              >
                <span className="text-[#f4f3ef] text-xs" aria-hidden="true">
                  ▸
                </span>
                <span>https://discord.gg/gvf</span>
              </a>
            </li>
          </ul>

          <div className="mt-6 pt-5 border-t border-white/[0.1] space-y-2.5">
            <p className="text-[16px] font-bold italic text-[#f4f3ef]">
              Twicelemon is thee bestie
            </p>
            <p className="text-[15px] font-semibold italic text-[#d4d4dc] flex flex-wrap items-center gap-2">
              <span className="font-mono-tabular text-xs not-italic tracking-wider text-[#f4f3ef]">
                Novex
              </span>
              <span className="text-[#9a9aa3] not-italic" aria-hidden="true">
                ╰
              </span>
              <span>Customer support</span>
            </p>
            <a
              href="https://discord.gg/novexrp"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 text-[15px] text-[#7aa8ff] hover:text-[#a2c3ff] hover:underline transition-colors"
            >
              <span className="text-[#f4f3ef] text-xs" aria-hidden="true">
                ▸
              </span>
              <span>https://discord.gg/novexrp</span>
            </a>
          </div>
        </div>

        {/* Right: Guestbook Wall */}
        <div className="lg:col-span-6 rounded-2xl border border-white/[0.12] bg-[#0a0a0e]/82 backdrop-blur-xl p-6 sm:p-8 shadow-xl">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-[#b8b8c2]">Guestbook</p>
              <h3 className="mt-0.5 text-xl font-semibold text-[#f4f3ef]">Leave a note</h3>
            </div>
            <div className="flex items-center gap-3">
              {isAdmin && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[11px] font-medium accent-text hover:bg-[var(--accent)]/20 transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                  <span>Admin</span>
                </button>
              )}
              <span className="text-xs font-mono-tabular text-[#b8b8c2]">
                {notes.length} {notes.length === 1 ? 'note' : 'notes'}
              </span>
            </div>
          </div>

          {settings.announcement && (
            <div className="mt-4 rounded-xl border border-[var(--accent)]/25 bg-[var(--accent)]/10 px-3.5 py-2.5 text-xs text-[#f4f3ef]">
              <span className="font-semibold accent-text mr-1.5">Notice:</span>
              <span>{settings.announcement}</span>
            </div>
          )}

          {settings.postingOpen ? (
            <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  maxLength={GUESTBOOK_CONSTRAINTS.handleMaxLength}
                  placeholder="Your handle"
                  aria-label="Your handle"
                  className="sm:w-40 px-3.5 py-2.5 rounded-xl border border-white/[0.12] bg-[#070709]/80 text-sm text-[#f4f3ef] placeholder:text-[#8f8f99] focus:border-[var(--accent)] focus:outline-none transition-colors"
                />
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={GUESTBOOK_CONSTRAINTS.messageMaxLength}
                  placeholder="Drop a note on the wall..."
                  aria-label="Note message"
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-white/[0.12] bg-[#070709]/80 text-sm text-[#f4f3ef] placeholder:text-[#8f8f99] focus:border-[var(--accent)] focus:outline-none transition-colors"
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] text-[#8f8f99]">Notes are permanent once posted</span>
                <button
                  type="submit"
                  disabled={!message.trim() || submitting}
                  className="accent-bg disabled:opacity-40 disabled:cursor-not-allowed px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{submitting ? 'Posting...' : 'Post Note'}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="mt-5 rounded-xl border border-white/[0.12] bg-[#070709]/70 px-4 py-3 text-xs text-[#b8b8c2]">
              Guestbook posting is temporarily paused by the owner.
            </div>
          )}

          {errorMessage && (
            <div className="mt-4 rounded-xl border border-red-400/25 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
              {errorMessage}
            </div>
          )}

          {loading ? (
            <div className="mt-6 pt-6 border-t border-white/[0.1] text-center py-6">
              <p className="text-sm text-[#9a9aa3]">Loading notes...</p>
            </div>
          ) : sortedNotes.length === 0 ? (
            <div className="mt-6 pt-6 border-t border-white/[0.1] text-center py-6">
              <p className="text-sm text-[#9a9aa3]">No notes yet — be the first to sign the wall.</p>
            </div>
          ) : (
            <ul className="mt-6 divide-y divide-white/[0.1] border-t border-white/[0.1]">
              {sortedNotes.map((note) => {
                const isBusy = busyId === note.id;
                const isConfirmingDelete = confirmDeleteId === note.id;
                const isReplying = replyingId === note.id;
                const isLikedByMe = isAdmin
                  ? Boolean(note.ownerLiked)
                  : Boolean(likedNoteIds[note.id]);

                return (
                  <li key={note.id} className="py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs min-w-0">
                        {note.pinned && (
                          <span className="inline-flex items-center gap-1 accent-text font-medium">
                            <Pin className="w-3 h-3" aria-hidden="true" />
                            <span>Pinned</span>
                          </span>
                        )}
                        <span className="font-mono-tabular font-medium text-[#f4f3ef]">
                          @{note.authorHandle.replace(/^@+/, '')}
                        </span>
                        {note.ownerLiked && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium accent-text">
                            <Heart className="w-3 h-3 fill-current" aria-hidden="true" />
                            <span>twicebread liked</span>
                          </span>
                        )}
                        <span aria-hidden="true" className="text-[#8f8f99]">
                          ·
                        </span>
                        <span className="text-[#9a9aa3]">{note.timestamp}</span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleLikeClick(note)}
                          disabled={isBusy}
                          aria-pressed={isLikedByMe}
                          aria-label={isLikedByMe ? 'Unlike note' : 'Like note'}
                          title={
                            isAdmin
                              ? note.ownerLiked
                                ? 'Remove your like'
                                : 'Like as twicebread'
                              : isLikedByMe
                                ? 'Unlike note'
                                : 'Like note'
                          }
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-40 ${
                            isLikedByMe
                              ? 'text-rose-300 bg-rose-500/15'
                              : 'text-[#9a9aa3] hover:text-rose-200 hover:bg-white/[0.08]'
                          }`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${isLikedByMe ? 'fill-current' : ''}`}
                            aria-hidden="true"
                          />
                          {note.likesCount > 0 && (
                            <span className="font-mono-tabular">{note.likesCount}</span>
                          )}
                        </button>

                        {isAdmin && (
                          <>
                            <button
                              type="button"
                              onClick={() => void handlePinClick(note)}
                              disabled={isBusy}
                              title={note.pinned ? 'Unpin note' : 'Pin note'}
                            aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-40 ${
                              note.pinned
                                ? 'accent-text bg-[var(--accent)]/15'
                                : 'text-[#9a9aa3] hover:text-[#f4f3ef] hover:bg-white/[0.08]'
                            }`}
                          >
                            <Pin className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openReplyBox(note)}
                            disabled={isBusy}
                            title={note.adminReply ? 'Edit reply' : 'Reply to note'}
                            aria-label={note.adminReply ? 'Edit reply' : 'Reply to note'}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-40 ${
                              isReplying
                                ? 'accent-text bg-[var(--accent)]/15'
                                : 'text-[#9a9aa3] hover:text-[#f4f3ef] hover:bg-white/[0.08]'
                            }`}
                          >
                            <MessageSquareReply className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          {isConfirmingDelete ? (
                            <div className="flex items-center gap-1 ml-1">
                              <button
                                type="button"
                                onClick={() => void handleConfirmDelete(note.id)}
                                disabled={isBusy}
                                className="px-2 py-1 rounded-md bg-red-500/20 border border-red-400/35 text-[11px] font-medium text-red-200 hover:bg-red-500/30 cursor-pointer disabled:opacity-40"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 rounded-md border border-white/[0.14] text-[11px] text-[#b8b8c2] hover:bg-white/[0.08] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setReplyingId(null);
                                setConfirmDeleteId(note.id);
                              }}
                              disabled={isBusy}
                              title="Delete note"
                              aria-label="Delete note"
                              className="p-1.5 rounded-lg text-[#9a9aa3] hover:text-red-300 hover:bg-red-500/10 transition-colors cursor-pointer disabled:opacity-40"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          )}
                          </>
                        )}
                      </div>
                    </div>

                    <p className="mt-1 text-sm text-[#d4d4dc] leading-relaxed break-words">
                      {note.message}
                    </p>

                    {note.adminReply && !isReplying && (
                      <div className="mt-2.5 ml-3 pl-3 border-l-2 border-[var(--accent)]/60">
                        <div className="flex items-center gap-2 text-[11px]">
                          <span className="font-mono-tabular font-semibold accent-text">
                            twicebread
                          </span>
                          <span className="text-[#8f8f99]">Owner</span>
                          {note.adminRepliedAt && (
                            <>
                              <span aria-hidden="true" className="text-[#8f8f99]">
                                ·
                              </span>
                              <span className="text-[#8f8f99]">{note.adminRepliedAt}</span>
                            </>
                          )}
                        </div>
                        <p className="mt-0.5 text-[13px] text-[#e4e4e7] leading-relaxed break-words">
                          {note.adminReply}
                        </p>
                      </div>
                    )}

                    {isAdmin && isReplying && (
                      <form
                        onSubmit={(e) => void handleSaveReply(e, note.id)}
                        className="mt-3 ml-3 pl-3 border-l-2 border-[var(--accent)]/60 space-y-2"
                      >
                        <input
                          type="text"
                          autoFocus
                          maxLength={GUESTBOOK_CONSTRAINTS.replyMaxLength}
                          value={replyDraft}
                          onChange={(e) => setReplyDraft(e.target.value)}
                          placeholder="Write your reply as twicebread..."
                          aria-label="Owner reply"
                          className="w-full px-3 py-2 rounded-lg border border-white/[0.14] bg-[#070709] text-xs text-[#f4f3ef] placeholder:text-[#6e6e78] focus:border-[var(--accent)] focus:outline-none"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="submit"
                            disabled={isBusy || !replyDraft.trim()}
                            className="accent-bg disabled:opacity-40 px-3 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer"
                          >
                            {note.adminReply ? 'Update reply' : 'Post reply'}
                          </button>
                          {note.adminReply && (
                            <button
                              type="button"
                              onClick={() => void handleClearReply(note.id)}
                              disabled={isBusy}
                              className="px-2.5 py-1.5 rounded-lg border border-red-400/25 text-[11px] text-red-200 hover:bg-red-500/10 cursor-pointer disabled:opacity-40"
                            >
                              Remove reply
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setReplyingId(null);
                              setReplyDraft('');
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-white/[0.14] text-[11px] text-[#b8b8c2] hover:bg-white/[0.08] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
