import {useCallback, useEffect, useRef, useState} from 'react';
import {Volume2, VolumeX} from 'lucide-react';

const INTRO_VIDEO_ID = 'r9L4AseD-aA';

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  mute: () => void;
  unMute: () => void;
  setVolume: (volume: number) => void;
  setLoop: (loopPlaylists: boolean) => void;
  destroy: () => void;
}

interface YTEvent {
  data: number;
  target: YTPlayer;
}

interface YTGlobal {
  Player: new (
    element: HTMLElement,
    options: {
      height: string | number;
      width: string | number;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: YTEvent) => void;
        onStateChange?: (event: YTEvent) => void;
      };
    },
  ) => YTPlayer;
  PlayerState: {
    ENDED: number;
  };
}

declare global {
  interface Window {
    YT?: YTGlobal;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export function BikiniBottomPlayer() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const mutedRef = useRef(false);
  const unlockedRef = useRef(false);
  const [muted, setMuted] = useState(false);

  const unlockAndPlay = useCallback(() => {
    if (unlockedRef.current) return;
    unlockedRef.current = true;
    const player = playerRef.current;
    if (!player) return;
    setMuted(false);
    mutedRef.current = false;
    try {
      player.unMute();
      player.setVolume(65);
      player.playVideo();
    } catch {
      // Ignore player readiness errors
    }
  }, []);

  useEffect(() => {
    let destroyed = false;

    const initPlayer = () => {
      if (destroyed || !containerRef.current || !window.YT?.Player || playerRef.current) return;

      playerRef.current = new window.YT.Player(containerRef.current, {
        width: 1,
        height: 1,
        videoId: INTRO_VIDEO_ID,
        playerVars: {
          autoplay: 1,
          loop: 1,
          playlist: INTRO_VIDEO_ID,
          controls: 0,
          playsinline: 1,
          rel: 0,
        },
        events: {
          onReady: (event) => {
            if (destroyed) return;
            try {
              event.target.setLoop(true);
              event.target.setVolume(65);
              if (mutedRef.current) {
                event.target.mute();
              } else {
                event.target.unMute();
              }
              event.target.playVideo();
            } catch {
              // Autoplay may wait for first user gesture
            }
          },
          onStateChange: (event) => {
            if (destroyed) return;
            // Explicitly restart when the intro finishes so repeat always works
            if (event.data === (window.YT?.PlayerState.ENDED ?? 0)) {
              try {
                event.target.seekTo(0, true);
                event.target.playVideo();
              } catch {
                // Ignore
              }
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevReady?.();
        initPlayer();
      };
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.async = true;
        document.head.appendChild(tag);
      }
    }

    const onFirstGesture = () => {
      unlockAndPlay();
    };
    window.addEventListener('pointerdown', onFirstGesture, {once: true});
    window.addEventListener('keydown', onFirstGesture, {once: true});

    return () => {
      destroyed = true;
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignore destroy errors
        }
        playerRef.current = null;
      }
    };
  }, [unlockAndPlay]);

  const handleToggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const player = playerRef.current;
    if (!unlockedRef.current) {
      unlockAndPlay();
      return;
    }
    const nextMuted = !muted;
    setMuted(nextMuted);
    mutedRef.current = nextMuted;
    if (!player) return;
    try {
      if (nextMuted) {
        player.mute();
      } else {
        player.unMute();
        player.setVolume(65);
        player.playVideo();
      }
    } catch {
      // Ignore
    }
  };

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-[9999px] -top-[9999px] w-px h-px overflow-hidden opacity-0"
      >
        <div ref={containerRef} />
      </div>

      <button
        type="button"
        onClick={handleToggleMute}
        aria-label={muted ? 'Unmute SpongeBob theme song' : 'Mute SpongeBob theme song'}
        title={muted ? 'Unmute intro song' : 'Mute intro song'}
        className="fixed bottom-5 right-5 z-40 w-10 h-10 rounded-full border border-white/[0.16] bg-[#0a0a0e]/82 backdrop-blur-xl text-[#f4f3ef] hover:border-[var(--accent)] hover:accent-text flex items-center justify-center shadow-lg transition-colors cursor-pointer"
      >
        {muted ? (
          <VolumeX className="w-4 h-4" aria-hidden="true" />
        ) : (
          <Volume2 className="w-4 h-4" aria-hidden="true" />
        )}
      </button>
    </>
  );
}
