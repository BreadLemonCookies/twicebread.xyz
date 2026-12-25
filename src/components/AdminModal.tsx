import {useEffect, useState} from 'react';
import {Lock, LogOut, MessageSquare, Pin, ShieldCheck, X} from 'lucide-react';
import type {GuestbookNote, GuestbookSettings} from '../types/profile';
import {GUESTBOOK_CONSTRAINTS} from '../firebase';

const ADMIN_CODE_SHA256 =
  '31d8edb99534fd4800651db4d241d86e0380fa7376718b88590c2d772b41d5f4';

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await window.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

interface AdminModalProps {
  open: boolean;
  onClose: () => void;
  codeUnlocked: boolean;
  onUnlockCode: () => void;
  isOwnerSignedIn: boolean;
  signedInEmail: string | null;
  onSignInOwner: () => Promise<void>;
  onLockAdmin: () => void;
  onSignOutOwner: () => Promise<void>;
  notes: GuestbookNote[];
  settings: GuestbookSettings;
  onSaveSettings: (postingOpen: boolean, announcement: string) => Promise<boolean>;
}

export function AdminModal({
  open,
  onClose,
  codeUnlocked,
  onUnlockCode,
  isOwnerSignedIn,
  signedInEmail,
  onSignInOwner,
  onLockAdmin,
  onSignOutOwner,
  notes,
  settings,
  onSaveSettings,
}: AdminModalProps) {
  const [codeInput, setCodeInput] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [announcementDraft, setAnnouncementDraft] = useState(settings.announcement);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setAnnouncementDraft(settings.announcement);
  }, [settings.announcement, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isAdminActive = codeUnlocked && isOwnerSignedIn;
  const pinnedCount = notes.filter((n) => n.pinned).length;
  const repliedCount = notes.filter((n) => Boolean(n.adminReply)).length;

  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (verifying) return;
    const cleaned = codeInput.trim();
    if (!cleaned) {
      setCodeError('Enter your admin code.');
      return;
    }
    if (!window.crypto?.subtle) {
      setCodeError('Secure verification is unavailable in this browser.');
      return;
    }

    setVerifying(true);
    setCodeError(null);
    try {
      const digest = await sha256Hex(cleaned);
      if (digest === ADMIN_CODE_SHA256) {
        setCodeInput('');
        onUnlockCode();
      } else {
        setCodeError('Incorrect code.');
      }
    } finally {
      setVerifying(false);
    }
  };

  const handleOwnerVerify = async () => {
    if (signingIn) return;
    setSigningIn(true);
    setCodeError(null);
    try {
      await onSignInOwner();
    } finally {
      setSigningIn(false);
    }
  };

  const handleTogglePosting = async () => {
    if (savingSettings) return;
    setSavingSettings(true);
    try {
      await onSaveSettings(!settings.postingOpen, settings.announcement);
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingSettings) return;
    setSavingSettings(true);
    try {
      await onSaveSettings(
        settings.postingOpen,
        announcementDraft.trim().slice(0, GUESTBOOK_CONSTRAINTS.announcementMaxLength),
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const handleJumpToWall = () => {
    onClose();
    const el = document.getElementById('about');
    el?.scrollIntoView({behavior: 'smooth'});
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Admin access"
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] rounded-2xl border border-white/[0.16] bg-[#0c0c11]/95 p-6 shadow-2xl text-[#f4f3ef]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl border border-white/[0.14] bg-white/[0.05] flex items-center justify-center accent-text">
              {isAdminActive ? (
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Lock className="w-4 h-4" aria-hidden="true" />
              )}
            </div>
            <div>
              <h2 className="text-base font-semibold leading-tight">
                {isAdminActive ? 'Owner Admin' : 'Admin Access'}
              </h2>
              <p className="text-xs text-[#9a9aa3]">
                {isAdminActive
                  ? 'Manage replies, pins, deletes, and wall settings'
                  : 'Locked guestbook controls'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin panel"
            className="w-8 h-8 rounded-lg hover:bg-white/[0.08] text-[#9a9aa3] hover:text-[#f4f3ef] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {!codeUnlocked ? (
          <form onSubmit={(e) => void handleCodeSubmit(e)} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-code-input" className="block text-xs text-[#b8b8c2] mb-2">
                Enter code
              </label>
              <input
                id="admin-code-input"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                autoFocus
                value={codeInput}
                onChange={(e) => {
                  setCodeInput(e.target.value);
                  if (codeError) setCodeError(null);
                }}
                placeholder="••••"
                className="w-full px-4 py-2.5 rounded-xl border border-white/[0.14] bg-[#070709] text-base tracking-[0.35em] font-mono-tabular text-[#f4f3ef] placeholder:text-[#6e6e78] focus:border-[var(--accent)] focus:outline-none transition-colors"
              />
            </div>

            {codeError && (
              <p className="text-xs text-red-300" role="alert">
                {codeError}
              </p>
            )}

            <button
              type="submit"
              disabled={verifying || !codeInput.trim()}
              className="w-full accent-bg disabled:opacity-45 disabled:cursor-not-allowed py-2.5 rounded-xl text-xs font-semibold transition-opacity cursor-pointer"
            >
              {verifying ? 'Checking...' : 'Unlock'}
            </button>
          </form>
        ) : !isOwnerSignedIn ? (
          <div className="mt-6 space-y-4">
            <p className="text-xs text-[#b8b8c2] leading-relaxed">
              Code accepted. Verify your owner Google account once in this browser so the database
              knows it&apos;s really you. After that, entering your code unlocks admin right away
              without signing in again.
            </p>
            {signedInEmail && (
              <p className="text-xs text-amber-200/90 rounded-xl border border-amber-400/20 bg-amber-500/10 px-3 py-2">
                Currently signed in with a different account. Please pick the owner account.
              </p>
            )}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleOwnerVerify()}
                disabled={signingIn}
                className="flex-1 accent-bg disabled:opacity-50 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-opacity"
              >
                {signingIn ? 'Verifying...' : 'Verify owner account'}
              </button>
              <button
                type="button"
                onClick={onLockAdmin}
                className="px-4 py-2.5 rounded-xl border border-white/[0.14] text-xs font-medium text-[#d4d4dc] hover:bg-white/[0.08] cursor-pointer transition-colors"
              >
                Lock
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            {/* Compact stats */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-white/[0.1] bg-[#070709]/80 px-3 py-2.5">
                <div className="text-[11px] text-[#9a9aa3]">Notes</div>
                <div className="mt-0.5 text-lg font-semibold font-mono-tabular">{notes.length}</div>
              </div>
              <div className="rounded-xl border border-white/[0.1] bg-[#070709]/80 px-3 py-2.5">
                <div className="text-[11px] text-[#9a9aa3] inline-flex items-center gap-1">
                  <Pin className="w-3 h-3" aria-hidden="true" />
                  <span>Pinned</span>
                </div>
                <div className="mt-0.5 text-lg font-semibold font-mono-tabular">{pinnedCount}</div>
              </div>
              <div className="rounded-xl border border-white/[0.1] bg-[#070709]/80 px-3 py-2.5">
                <div className="text-[11px] text-[#9a9aa3] inline-flex items-center gap-1">
                  <MessageSquare className="w-3 h-3" aria-hidden="true" />
                  <span>Replies</span>
                </div>
                <div className="mt-0.5 text-lg font-semibold font-mono-tabular">{repliedCount}</div>
              </div>
            </div>

            {/* Posting open/paused switch */}
            <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.1] bg-[#070709]/70 px-4 py-3">
              <div>
                <p className="text-xs font-medium text-[#f4f3ef]">Guestbook posting</p>
                <p className="text-[11px] text-[#9a9aa3]">
                  {settings.postingOpen
                    ? 'Visitors can post new notes'
                    : 'Paused — visitors cannot post'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleTogglePosting()}
                disabled={savingSettings}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  settings.postingOpen
                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 hover:bg-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-200 border border-amber-400/30 hover:bg-amber-500/30'
                }`}
              >
                {settings.postingOpen ? 'Open' : 'Paused'}
              </button>
            </div>

            {/* Wall announcement */}
            <form onSubmit={(e) => void handleSaveAnnouncement(e)} className="space-y-2">
              <label htmlFor="admin-announcement" className="block text-xs text-[#b8b8c2]">
                Guestbook announcement
              </label>
              <div className="flex gap-2">
                <input
                  id="admin-announcement"
                  type="text"
                  maxLength={GUESTBOOK_CONSTRAINTS.announcementMaxLength}
                  value={announcementDraft}
                  onChange={(e) => setAnnouncementDraft(e.target.value)}
                  placeholder="Optional notice above notes..."
                  className="flex-1 px-3 py-2 rounded-xl border border-white/[0.12] bg-[#070709] text-xs text-[#f4f3ef] placeholder:text-[#6e6e78] focus:border-[var(--accent)] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="accent-bg disabled:opacity-50 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                >
                  Save
                </button>
              </div>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-white/[0.1]">
              <button
                type="button"
                onClick={handleJumpToWall}
                className="accent-bg px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Manage guestbook
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onLockAdmin}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/[0.14] text-xs font-medium text-[#d4d4dc] hover:bg-white/[0.08] cursor-pointer transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Lock</span>
                </button>
                <button
                  type="button"
                  onClick={() => void onSignOutOwner()}
                  title="Sign out of owner Google account"
                  aria-label="Sign out of owner Google account"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/[0.1] text-xs text-[#9a9aa3] hover:text-[#f4f3ef] hover:bg-white/[0.08] cursor-pointer transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
