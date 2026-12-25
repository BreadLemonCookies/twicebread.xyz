import {useEffect, useRef, useState} from 'react';
import {Check, Copy} from 'lucide-react';
import type {HubProfile} from '../types/profile';
import {isSafeHttpUrl} from '../utils/embeds';
import {PlatformIcon} from './PlatformIcon';
import {SafeImage} from './SafeImage';

interface HeroSectionProps {
  profile: HubProfile;
  onCopyText: (value: string, label: string) => void;
  onLinkClick: (linkId: string) => void;
}

export function HeroSection({profile, onCopyText, onLinkClick}: HeroSectionProps) {
  const [typedText, setTypedText] = useState(profile.bioLines[0] || '');
  const [copiedHandle, setCopiedHandle] = useState(false);
  const [tilt, setTilt] = useState({rx: 0, ry: 0, gx: 50, gy: 50, active: false});
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const lines = profile.bioLines.filter(Boolean);
    if (lines.length === 0) {
      setTypedText('');
      return;
    }
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || lines.length === 1) {
      setTypedText(lines[0]);
      return;
    }

    let lineIdx = 0;
    let charIdx = lines[0].length;
    let deleting = true;
    let timeoutId = 0;

    setTypedText(lines[0]);

    const step = () => {
      const current = lines[lineIdx % lines.length];
      if (!deleting) {
        charIdx++;
        setTypedText(current.slice(0, charIdx));
        if (charIdx >= current.length) {
          deleting = true;
          timeoutId = window.setTimeout(step, 2600);
          return;
        }
        timeoutId = window.setTimeout(step, 34);
      } else {
        charIdx--;
        setTypedText(current.slice(0, charIdx));
        if (charIdx <= 0) {
          deleting = false;
          lineIdx = (lineIdx + 1) % lines.length;
          timeoutId = window.setTimeout(step, 320);
          return;
        }
        timeoutId = window.setTimeout(step, 18);
      }
    };

    timeoutId = window.setTimeout(step, 3200);
    return () => window.clearTimeout(timeoutId);
  }, [profile.bioLines]);

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 6,
      ry: (px - 0.5) * 7,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleCardPointerLeave = () => {
    setTilt({rx: 0, ry: 0, gx: 50, gy: 50, active: false});
  };

  const handleCopyHandle = () => {
    onCopyText(`@${profile.handle}`, 'Handle');
    setCopiedHandle(true);
    window.setTimeout(() => setCopiedHandle(false), 1800);
  };

  const dockLinks = profile.links.filter((l) => l.visible).slice(0, 7);

  return (
    <section id="overview" className="relative pt-14 pb-12 sm:pt-20 sm:pb-16">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 flex justify-center">
        {/* Centered 3D-Tilt Identity Card floating over the full-bleed background */}
        <div className="w-full max-w-[540px]" style={{perspective: '1100px'}}>
          <div
            ref={cardRef}
            onPointerMove={handleCardPointerMove}
            onPointerLeave={handleCardPointerLeave}
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition: tilt.active
                ? 'transform 120ms ease-out'
                : 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            className="relative rounded-2xl border border-white/[0.14] bg-[#0a0a0e]/82 backdrop-blur-xl p-6 sm:p-8 flex flex-col justify-between overflow-hidden shadow-2xl"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: tilt.active ? 1 : 0,
                background: `radial-gradient(360px circle at ${tilt.gx}% ${tilt.gy}%, rgba(var(--accent-rgb), 0.14), transparent 62%)`,
              }}
            />

            <div className="relative z-10 flex flex-col gap-6">
              <div className="flex items-start gap-4">
                <div className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-2xl overflow-hidden border border-white/[0.2] bg-[#070709] shadow-lg">
                  <SafeImage
                    src={profile.avatarUrl}
                    alt={`${profile.displayName} profile avatar`}
                    className="w-full h-full object-cover object-center"
                    fallbackLabel={profile.displayName}
                  />
                </div>
                <div className="min-w-0 flex-1 pt-1">
                  <h1 className="text-3xl sm:text-[38px] font-bold tracking-tight leading-[1.06] text-[#f4f3ef] truncate">
                    {profile.displayName}
                  </h1>
                  <button
                    type="button"
                    onClick={handleCopyHandle}
                    className="mt-2 inline-flex items-center gap-1.5 text-sm font-mono-tabular text-[#b8b8c2] hover:text-[#f4f3ef] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    aria-label="Copy profile handle"
                  >
                    <span>@{profile.handle}</span>
                    {copiedHandle ? (
                      <Check className="w-3.5 h-3.5 accent-text" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
                    )}
                  </button>
                  <p className="mt-2 text-xs text-[#b8b8c2] flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>{profile.location}</span>
                    <span aria-hidden="true" className="opacity-45">
                      ·
                    </span>
                    <span>Since {profile.joinedYear}</span>
                  </p>
                </div>
              </div>

              <p className="text-[15px] leading-relaxed text-[#ecebe7] min-h-[3rem]">
                {typedText}
                <span
                  className="inline-block w-[2px] h-[1em] align-middle ml-1 accent-bg caret-blink"
                  aria-hidden="true"
                />
              </p>

              <div className="flex flex-wrap items-center gap-2">
                {dockLinks.map((item) => {
                  const safeUrl = isSafeHttpUrl(item.url) ? item.url : '#';
                  if (item.copyOnly) {
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onCopyText(item.handle, item.title);
                          onLinkClick(item.id);
                        }}
                        title={`${item.title} — click to copy ${item.handle}`}
                        aria-label={`${item.title}: copy ${item.handle}`}
                        className="w-11 h-11 rounded-xl border border-white/[0.12] bg-white/[0.05] hover:bg-white/[0.12] hover:border-white/[0.28] text-[#e4e4e7] hover:text-white flex items-center justify-center transition-all duration-150 hover:-translate-y-0.5 cursor-pointer"
                      >
                        <PlatformIcon platform={item.platform} className="w-[18px] h-[18px]" />
                      </button>
                    );
                  }
                  return (
                    <a
                      key={item.id}
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onLinkClick(item.id)}
                      title={`${item.title} (${item.handle})`}
                      aria-label={`Open ${item.title}`}
                      className="w-11 h-11 rounded-xl border border-white/[0.12] bg-white/[0.05] hover:bg-white/[0.12] hover:border-white/[0.28] text-[#e4e4e7] hover:text-white flex items-center justify-center transition-all duration-150 hover:-translate-y-0.5"
                    >
                      <PlatformIcon platform={item.platform} className="w-[18px] h-[18px]" />
                    </a>
                  );
                })}
              </div>
            </div>

            <div className="relative z-10 mt-7 pt-5 border-t border-white/[0.1] flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-[#b8b8c2] truncate">Discord</p>
                <p className="text-sm font-medium text-[#f4f3ef] mt-0.5 truncate">
                  Server Executive
                </p>
              </div>
              <a
                href="https://discord.gg/gvraa"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono-tabular text-[#7aa8ff] hover:text-[#a2c3ff] hover:underline whitespace-nowrap shrink-0"
              >
                discord.gg/gvraa
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
