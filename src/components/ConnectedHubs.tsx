import {ArrowUpRight, Copy} from 'lucide-react';
import type {HubProfile} from '../types/profile';
import {PlatformIcon} from './PlatformIcon';
import {SafeImage} from './SafeImage';

interface ConnectedHubsProps {
  profile: HubProfile;
  onCopyText: (value: string, label: string) => void;
  onLinkClick: (linkId: string) => void;
}

const DISCORD_USER_URL = 'https://discord.com/users/919331428737622026';
const SPOTIFY_USER_URL = 'https://open.spotify.com/user/31du7wzhtvvmjkf5ry7ynjyfyrw4';
const ROBLOX_USER_URL = 'https://www.roblox.com/users/7890760467/profile';

export function ConnectedHubs({profile, onCopyText, onLinkClick}: ConnectedHubsProps) {
  return (
    <section id="connected" className="py-10 sm:py-14">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="mb-8">
          <p className="text-xs text-[#d4d4dc]">Connected Accounts</p>
          <h2 className="mt-1 text-3xl sm:text-4xl font-bold tracking-tight text-[#f4f3ef]">
            Find me here
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {/* 1. Discord */}
          <article className="rounded-2xl border border-white/[0.12] bg-[#0a0a0e]/82 backdrop-blur-xl p-6 flex flex-col justify-between gap-6 shadow-xl">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-sm font-medium text-[#f4f3ef]">
                  <PlatformIcon platform="discord" className="w-4 h-4 accent-text" />
                  <span>Discord</span>
                </div>
                <button
                  type="button"
                  onClick={() => onCopyText(DISCORD_USER_URL, 'Discord link')}
                  aria-label="Copy Discord link"
                  className="text-[#b8b8c2] hover:text-[#f4f3ef] transition-colors cursor-pointer"
                >
                  <Copy className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-5 flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl overflow-hidden border border-white/[0.18] shrink-0 bg-[#070709]">
                  <SafeImage
                    src={profile.avatarUrl}
                    alt={`${profile.displayName} Discord avatar`}
                    className="w-full h-full object-cover"
                    fallbackLabel={profile.displayName}
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold text-[#f4f3ef] truncate">
                    {profile.discord.displayName}
                  </h3>
                  <p className="text-xs font-mono-tabular text-[#b8b8c2] truncate mt-0.5">
                    Server Executive
                  </p>
                </div>
              </div>
              <p className="mt-4 text-xs font-mono-tabular text-[#9a9aa3] truncate">
                ID: 919331428737622026
              </p>
            </div>

            <a
              href={DISCORD_USER_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onLinkClick('link-discord')}
              className="accent-bg w-full py-2.5 px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:brightness-110 transition-all"
            >
              <span>Open Discord</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </article>

          {/* 2. Spotify */}
          <article className="rounded-2xl border border-white/[0.12] bg-[#0a0a0e]/82 backdrop-blur-xl p-6 flex flex-col justify-between gap-6 shadow-xl">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-sm font-medium text-[#f4f3ef]">
                  <PlatformIcon platform="spotify" className="w-4 h-4 accent-text" />
                  <span>Spotify</span>
                </div>
                <button
                  type="button"
                  onClick={() => onCopyText(SPOTIFY_USER_URL, 'Spotify link')}
                  aria-label="Copy Spotify link"
                  className="text-[#b8b8c2] hover:text-[#f4f3ef] transition-colors cursor-pointer"
                >
                  <Copy className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <h3 className="mt-5 text-lg font-semibold text-[#f4f3ef]">
                {profile.displayName} on Spotify
              </h3>
              <p className="mt-2 text-sm text-[#b8b8c2] leading-relaxed">
                {profile.spotify.monthlyMood}
              </p>
              <p className="mt-4 text-xs font-mono-tabular text-[#9a9aa3] truncate">
                31du7wzhtvvmjkf5ry7ynjyfyrw4
              </p>
            </div>

            <a
              href={SPOTIFY_USER_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onLinkClick('link-spotify')}
              className="w-full py-2.5 px-4 rounded-xl border border-white/[0.16] hover:border-[var(--accent)] text-[#f4f3ef] hover:accent-text bg-white/[0.04] hover:bg-white/[0.08] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Open Spotify</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </article>

          {/* 3. Roblox */}
          <article className="rounded-2xl border border-white/[0.12] bg-[#0a0a0e]/82 backdrop-blur-xl p-6 flex flex-col justify-between gap-6 shadow-xl">
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-sm font-medium text-[#f4f3ef]">
                  <PlatformIcon platform="roblox" className="w-4 h-4 accent-text" />
                  <span>Roblox</span>
                </div>
                <button
                  type="button"
                  onClick={() => onCopyText(ROBLOX_USER_URL, 'Roblox link')}
                  aria-label="Copy Roblox link"
                  className="text-[#b8b8c2] hover:text-[#f4f3ef] transition-colors cursor-pointer"
                >
                  <Copy className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <h3 className="mt-5 text-lg font-semibold text-[#f4f3ef]">
                {profile.displayName} on Roblox
              </h3>
              <p className="mt-2 text-sm text-[#b8b8c2] leading-relaxed">
                Player profile, games, and favorites on Roblox.
              </p>
              <p className="mt-4 text-xs font-mono-tabular text-[#9a9aa3] truncate">
                ID: 7890760467
              </p>
            </div>

            <a
              href={ROBLOX_USER_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onLinkClick('link-roblox')}
              className="w-full py-2.5 px-4 rounded-xl border border-white/[0.16] hover:border-[var(--accent)] text-[#f4f3ef] hover:accent-text bg-white/[0.04] hover:bg-white/[0.08] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Open Roblox</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
