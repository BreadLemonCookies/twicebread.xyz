import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Check} from 'lucide-react';
import {onAuthStateChanged, signInWithPopup, signOut, type User} from 'firebase/auth';
import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {AdminModal} from './components/AdminModal';
import {AmbientBackdrop} from './components/AmbientBackdrop';
import {BikiniBottomPlayer} from './components/BikiniBottomPlayer';
import {ConnectedHubs} from './components/ConnectedHubs';
import {ErrorBoundary} from './components/ErrorBoundary';
import {GalleryAndWall} from './components/GalleryAndWall';
import {HeroSection} from './components/HeroSection';
import {LinksDirectory} from './components/LinksDirectory';
import {BubbleTransition} from './components/BubbleTransition';
import {CursorBubbles} from './components/CursorBubbles';
import {DEFAULT_PROFILE} from './data/defaultProfile';
import {
  GUESTBOOK_CONSTRAINTS,
  OWNER_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from './firebase';
import type {GuestbookNote, GuestbookSettings} from './types/profile';

const STORAGE_CLICKS_KEY = 'twicebread_hub_clicks_v2';
const STORAGE_LIKES_KEY = 'twicebread_hub_likes_v1';
const POST_COOLDOWN_MS = 5000;
const DEFAULT_SETTINGS: GuestbookSettings = {
  postingOpen: true,
  announcement: '',
};

function loadStoredClicks(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(STORAGE_CLICKS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, number>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function loadStoredLikes(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(STORAGE_LIKES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};
    const next: Record<string, boolean> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (value === true) next[key] = true;
    }
    return next;
  } catch {
    return {};
  }
}

function formatNoteTimestamp(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }
  return 'Just now';
}

function getFriendlyFirestoreMessage(error: unknown, fallback: string): string {
  const raw = error instanceof Error ? error.message : String(error);
  if (raw.includes('Quota exceeded')) {
    return 'Daily database limit reached. Please try again tomorrow after midnight Pacific.';
  }
  return fallback;
}

export default function App() {
  const [clickDeltas, setClickDeltas] = useState<Record<string, number>>(loadStoredClicks);
  const [likedNoteIds, setLikedNoteIds] = useState<Record<string, boolean>>(loadStoredLikes);
  const [notes, setNotes] = useState<GuestbookNote[]>([]);
  const [notesLoading, setNotesLoading] = useState(true);
  const [notesError, setNotesError] = useState<string | null>(null);
  const [settings, setSettings] = useState<GuestbookSettings>(DEFAULT_SETTINGS);

  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [codeUnlocked, setCodeUnlocked] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const [toast, setToast] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const lastPostAtRef = useRef<number>(0);

  const isOwnerSignedIn = Boolean(
    user && user.emailVerified && user.email === OWNER_EMAIL,
  );
  const isAdmin = codeUnlocked && isOwnerSignedIn;

  const profile = useMemo(
    () => ({
      ...DEFAULT_PROFILE,
      links: DEFAULT_PROFILE.links.map((l) => ({
        ...l,
        clicks: l.clicks + (clickDeltas[l.id] || 0),
      })),
    }),
    [clickDeltas],
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', profile.accent);
  }, [profile.accent]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CLICKS_KEY, JSON.stringify(clickDeltas));
    } catch {
      // Ignore storage errors
    }
  }, [clickDeltas]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_LIKES_KEY, JSON.stringify(likedNoteIds));
    } catch {
      // Ignore storage errors
    }
  }, [likedNoteIds]);

  useEffect(() => {
    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
    });
  }, []);

  useEffect(() => {
    const notesPath = GUESTBOOK_CONSTRAINTS.collection;
    const notesQuery = query(
      collection(db, notesPath),
      orderBy('createdAt', 'desc'),
      limit(GUESTBOOK_CONSTRAINTS.queryLimit),
    );

    const unsubscribe = onSnapshot(
      notesQuery,
      (snapshot) => {
        const nextNotes: GuestbookNote[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            authorHandle: typeof data.authorHandle === 'string' ? data.authorHandle : 'visitor',
            message: typeof data.message === 'string' ? data.message : '',
            timestamp: formatNoteTimestamp(data.createdAt),
            adminReply: typeof data.adminReply === 'string' ? data.adminReply : undefined,
            adminRepliedAt: data.adminRepliedAt
              ? formatNoteTimestamp(data.adminRepliedAt)
              : undefined,
            pinned: data.pinned === true,
            likesCount:
              typeof data.likesCount === 'number' &&
              Number.isFinite(data.likesCount) &&
              data.likesCount >= 0
                ? Math.floor(data.likesCount)
                : 0,
            ownerLiked: data.ownerLiked === true,
          };
        });
        setNotes(nextNotes);
        setNotesError(null);
        setNotesLoading(false);
      },
      (error) => {
        setNotesLoading(false);
        setNotesError(getFriendlyFirestoreMessage(error, 'Could not load guestbook notes right now.'));
        try {
          handleFirestoreError(error, OperationType.LIST, notesPath);
        } catch {
          // Structured error already logged for diagnostics
        }
      },
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    const settingsPath = `${GUESTBOOK_CONSTRAINTS.settingsCollection}/${GUESTBOOK_CONSTRAINTS.settingsDocId}`;
    const unsubscribe = onSnapshot(
      doc(db, GUESTBOOK_CONSTRAINTS.settingsCollection, GUESTBOOK_CONSTRAINTS.settingsDocId),
      (snap) => {
        if (!snap.exists()) {
          setSettings(DEFAULT_SETTINGS);
          return;
        }
        const data = snap.data();
        setSettings({
          postingOpen: typeof data.postingOpen === 'boolean' ? data.postingOpen : true,
          announcement: typeof data.announcement === 'string' ? data.announcement : '',
        });
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, settingsPath);
        } catch {
          // Structured error already logged for diagnostics
        }
      },
    );

    return unsubscribe;
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  const handleCopyText = useCallback(
    (value: string, label: string) => {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard
          .writeText(value)
          .then(() => showToast(`Copied ${label}`))
          .catch(() => showToast(`${label}: ${value}`));
      } else {
        showToast(`${label}: ${value}`);
      }
    },
    [showToast],
  );

  const getAudioEnergy = useCallback(() => 0, []);

  const handleLinkClick = useCallback((linkId: string) => {
    setClickDeltas((prev) => ({
      ...prev,
      [linkId]: (prev[linkId] || 0) + 1,
    }));
  }, []);

  const handleSignInOwner = useCallback(async () => {
    try {
      googleProvider.setCustomParameters({prompt: 'select_account'});
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user.email === OWNER_EMAIL && result.user.emailVerified) {
        showToast('Owner admin unlocked');
      } else {
        showToast('That account is not the owner');
      }
    } catch {
      showToast('Sign-in cancelled');
    }
  }, [showToast]);

  const handleLockAdmin = useCallback(() => {
    setCodeUnlocked(false);
    setAdminModalOpen(false);
    showToast('Admin locked');
  }, [showToast]);

  const handleSignOutOwner = useCallback(async () => {
    setCodeUnlocked(false);
    setAdminModalOpen(false);
    try {
      if (auth.currentUser) {
        await signOut(auth);
      }
    } catch {
      // Ignore sign-out errors
    }
    showToast('Signed out & locked');
  }, [showToast]);

  const handleAddNote = useCallback(
    async (rawHandle: string, rawMessage: string): Promise<boolean> => {
      const now = Date.now();
      if (now - lastPostAtRef.current < POST_COOLDOWN_MS) {
        setNotesError('Please wait a few seconds before posting another note.');
        return false;
      }

      const authorHandle = rawHandle.trim().slice(0, GUESTBOOK_CONSTRAINTS.handleMaxLength);
      const message = rawMessage.trim().slice(0, GUESTBOOK_CONSTRAINTS.messageMaxLength);
      if (
        authorHandle.length < GUESTBOOK_CONSTRAINTS.handleMinLength ||
        message.length < GUESTBOOK_CONSTRAINTS.messageMinLength
      ) {
        return false;
      }

      const notesPath = GUESTBOOK_CONSTRAINTS.collection;
      setNotesError(null);
      try {
        await addDoc(collection(db, notesPath), {
          authorHandle,
          message,
          createdAt: serverTimestamp(),
        });
        lastPostAtRef.current = Date.now();
        showToast('Note posted');
        return true;
      } catch (error) {
        setNotesError(getFriendlyFirestoreMessage(error, 'Could not post note. Please try again.'));
        try {
          handleFirestoreError(error, OperationType.CREATE, notesPath);
        } catch {
          // Structured error already logged for diagnostics
        }
        return false;
      }
    },
    [showToast],
  );

  const handleReplyToNote = useCallback(
    async (noteId: string, replyText: string): Promise<boolean> => {
      if (!isAdmin) return false;
      const notePath = `${GUESTBOOK_CONSTRAINTS.collection}/${noteId}`;
      setNotesError(null);
      try {
        const cleaned = replyText.trim().slice(0, GUESTBOOK_CONSTRAINTS.replyMaxLength);
        if (!cleaned) {
          await updateDoc(doc(db, GUESTBOOK_CONSTRAINTS.collection, noteId), {
            adminReply: deleteField(),
            adminRepliedAt: deleteField(),
          });
          showToast('Reply removed');
        } else {
          await updateDoc(doc(db, GUESTBOOK_CONSTRAINTS.collection, noteId), {
            adminReply: cleaned,
            adminRepliedAt: serverTimestamp(),
          });
          showToast('Reply saved');
        }
        return true;
      } catch (error) {
        setNotesError(getFriendlyFirestoreMessage(error, 'Could not update reply.'));
        try {
          handleFirestoreError(error, OperationType.UPDATE, notePath);
        } catch {
          // Structured error already logged for diagnostics
        }
        return false;
      }
    },
    [isAdmin, showToast],
  );

  const handleTogglePin = useCallback(
    async (noteId: string, nextPinned: boolean): Promise<boolean> => {
      if (!isAdmin) return false;
      const notePath = `${GUESTBOOK_CONSTRAINTS.collection}/${noteId}`;
      setNotesError(null);
      try {
        await updateDoc(doc(db, GUESTBOOK_CONSTRAINTS.collection, noteId), {
          pinned: nextPinned,
        });
        showToast(nextPinned ? 'Note pinned' : 'Note unpinned');
        return true;
      } catch (error) {
        setNotesError(getFriendlyFirestoreMessage(error, 'Could not update pin state.'));
        try {
          handleFirestoreError(error, OperationType.UPDATE, notePath);
        } catch {
          // Structured error already logged for diagnostics
        }
        return false;
      }
    },
    [isAdmin, showToast],
  );

  const handleToggleLike = useCallback(
    async (note: GuestbookNote): Promise<boolean> => {
      const notePath = `${GUESTBOOK_CONSTRAINTS.collection}/${note.id}`;
      const noteRef = doc(db, GUESTBOOK_CONSTRAINTS.collection, note.id);
      setNotesError(null);

      try {
        if (isAdmin) {
          const nextOwnerLiked = !note.ownerLiked;
          if (nextOwnerLiked) {
            await updateDoc(noteRef, {
              ownerLiked: true,
              likesCount: increment(1),
            });
            setLikedNoteIds((prev) => ({...prev, [note.id]: true}));
            showToast('Liked note');
          } else {
            if (note.likesCount > 0) {
              await updateDoc(noteRef, {
                ownerLiked: false,
                likesCount: increment(-1),
              });
            } else {
              await updateDoc(noteRef, {
                ownerLiked: false,
              });
            }
            setLikedNoteIds((prev) => {
              const next = {...prev};
              delete next[note.id];
              return next;
            });
            showToast('Removed like');
          }
          return true;
        }

        const alreadyLiked = Boolean(likedNoteIds[note.id]);
        if (alreadyLiked && note.likesCount > 0) {
          await updateDoc(noteRef, {
            likesCount: increment(-1),
          });
          setLikedNoteIds((prev) => {
            const next = {...prev};
            delete next[note.id];
            return next;
          });
        } else {
          await updateDoc(noteRef, {
            likesCount: increment(1),
          });
          setLikedNoteIds((prev) => ({...prev, [note.id]: true}));
        }
        return true;
      } catch (error) {
        setNotesError(getFriendlyFirestoreMessage(error, 'Could not update like right now.'));
        try {
          handleFirestoreError(error, OperationType.UPDATE, notePath);
        } catch {
          // Structured error already logged for diagnostics
        }
        return false;
      }
    },
    [isAdmin, likedNoteIds, showToast],
  );

  const handleDeleteNote = useCallback(
    async (noteId: string): Promise<boolean> => {
      if (!isAdmin) return false;
      const notePath = `${GUESTBOOK_CONSTRAINTS.collection}/${noteId}`;
      setNotesError(null);
      try {
        await deleteDoc(doc(db, GUESTBOOK_CONSTRAINTS.collection, noteId));
        showToast('Note deleted');
        return true;
      } catch (error) {
        setNotesError(getFriendlyFirestoreMessage(error, 'Could not delete note.'));
        try {
          handleFirestoreError(error, OperationType.DELETE, notePath);
        } catch {
          // Structured error already logged for diagnostics
        }
        return false;
      }
    },
    [isAdmin, showToast],
  );

  const handleSaveSettings = useCallback(
    async (postingOpen: boolean, announcement: string): Promise<boolean> => {
      if (!isAdmin) return false;
      const settingsPath = `${GUESTBOOK_CONSTRAINTS.settingsCollection}/${GUESTBOOK_CONSTRAINTS.settingsDocId}`;
      setNotesError(null);
      try {
        const cleanedAnnouncement = announcement
          .trim()
          .slice(0, GUESTBOOK_CONSTRAINTS.announcementMaxLength);
        await setDoc(
          doc(db, GUESTBOOK_CONSTRAINTS.settingsCollection, GUESTBOOK_CONSTRAINTS.settingsDocId),
          {
            postingOpen,
            announcement: cleanedAnnouncement,
            updatedAt: serverTimestamp(),
          },
        );
        showToast('Guestbook settings saved');
        return true;
      } catch (error) {
        setNotesError(getFriendlyFirestoreMessage(error, 'Could not save settings.'));
        try {
          handleFirestoreError(error, OperationType.WRITE, settingsPath);
        } catch {
          // Structured error already logged for diagnostics
        }
        return false;
      }
    },
    [isAdmin, showToast],
  );

  return (
    <div className="relative min-h-screen bg-[#070709] text-[#f4f3ef]">
      <BubbleTransition />
      <CursorBubbles />
      <AmbientBackdrop
        backgroundUrl={profile.heroBannerUrl}
        accent={profile.accent}
        getAudioEnergy={getAudioEnergy}
      />

      <header className="sticky top-0 z-30 border-b border-white/[0.1] bg-[#070709]/72 backdrop-blur-xl">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#admin"
            onClick={(e) => {
              e.preventDefault();
              setAdminModalOpen(true);
            }}
            className="font-display text-lg font-bold tracking-tight text-[#f4f3ef] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {profile.displayName}
          </a>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#b8b8c2]"
          >
            <a
              href="#overview"
              className="hover:text-[#f4f3ef] transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <a
              href="#connected"
              className="hover:text-[#f4f3ef] transition-colors whitespace-nowrap shrink-0"
            >
              Connected
            </a>
            <a
              href="#channels"
              className="hover:text-[#f4f3ef] transition-colors whitespace-nowrap shrink-0"
            >
              Channels
            </a>
            <a
              href="#about"
              className="hover:text-[#f4f3ef] transition-colors whitespace-nowrap shrink-0"
            >
              Bio
            </a>
          </nav>
        </div>
      </header>

      <main className="relative z-10">
        <HeroSection
          profile={profile}
          onCopyText={handleCopyText}
          onLinkClick={handleLinkClick}
        />

        <BikiniBottomPlayer />

        <ConnectedHubs
          profile={profile}
          onCopyText={handleCopyText}
          onLinkClick={handleLinkClick}
        />

        <LinksDirectory
          links={profile.links}
          onLinkClick={handleLinkClick}
          onCopyText={handleCopyText}
        />

        <ErrorBoundary>
          <GalleryAndWall
            notes={notes}
            loading={notesLoading}
            errorMessage={notesError}
            settings={settings}
            isAdmin={isAdmin}
            likedNoteIds={likedNoteIds}
            onOpenAdmin={() => setAdminModalOpen(true)}
            onAddNote={handleAddNote}
            onToggleLike={handleToggleLike}
            onReplyToNote={handleReplyToNote}
            onTogglePin={handleTogglePin}
            onDeleteNote={handleDeleteNote}
          />
        </ErrorBoundary>
      </main>

      <AdminModal
        open={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
        codeUnlocked={codeUnlocked}
        onUnlockCode={() => setCodeUnlocked(true)}
        isOwnerSignedIn={isOwnerSignedIn}
        signedInEmail={user?.email ?? null}
        onSignInOwner={handleSignInOwner}
        onLockAdmin={handleLockAdmin}
        onSignOutOwner={handleSignOutOwner}
        notes={notes}
        settings={settings}
        onSaveSettings={handleSaveSettings}
      />

      <footer className="relative z-10 border-t border-white/[0.1] bg-[#070709]/68 backdrop-blur-md py-8">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#b8b8c2]">
          <p>
            © {new Date().getFullYear()} {profile.displayName} · Profile Hub
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => handleCopyText(window.location.href, 'Profile link')}
              className="hover:text-[#f4f3ef] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Copy Link
            </button>
            <a
              href="#overview"
              className="hover:text-[#f4f3ef] transition-colors whitespace-nowrap shrink-0"
            >
              Back to top
            </a>
          </div>
        </div>
      </footer>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-xl bg-[#111116]/95 border border-white/[0.18] text-xs font-medium text-[#f4f3ef] shadow-xl inline-flex items-center gap-2 backdrop-blur-md whitespace-nowrap"
        >
          <Check className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
