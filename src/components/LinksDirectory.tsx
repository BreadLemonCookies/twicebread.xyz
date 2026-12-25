import {ArrowUpRight, Copy} from 'lucide-react';
import type {ProfileLinkItem} from '../types/profile';
import {isSafeHttpUrl} from '../utils/embeds';
import {PlatformIcon} from './PlatformIcon';

interface LinksDirectoryProps {
  links: ProfileLinkItem[];
  onLinkClick: (id: string) => void;
  onCopyText: (value: string, label: string) => void;
}

export function LinksDirectory({links, onLinkClick, onCopyText}: LinksDirectoryProps) {
  const visible = links.filter((l) => l.visible);

  return (
    <section id="channels" className="py-10 sm:py-14">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="mb-6">
          <p className="text-xs text-[#d4d4dc]">All Links</p>
          <h2 className="mt-1 text-3xl sm:text-4xl font-bold tracking-tight text-[#f4f3ef]">
            Direct links
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {visible.map((item) => {
            const safeUrl = isSafeHttpUrl(item.url) ? item.url : '#';
            return (
              <div
                key={item.id}
                className="group rounded-2xl border border-white/[0.12] hover:border-white/[0.26] bg-[#0a0a0e]/82 hover:bg-[#111117]/90 backdrop-blur-xl p-4 sm:p-5 flex items-center justify-between gap-4 transition-all duration-150"
              >
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  <div className="w-11 h-11 rounded-xl border border-white/[0.12] bg-white/[0.04] group-hover:accent-border flex items-center justify-center text-[#e4e4e7] group-hover:accent-text shrink-0 transition-colors">
                    <PlatformIcon platform={item.platform} className="w-[18px] h-[18px]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[15px] font-semibold text-[#f4f3ef] truncate">
                      {item.title}
                    </h3>
                    <p className="text-xs font-mono-tabular text-[#b8b8c2] mt-0.5 truncate">
                      {item.url}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onCopyText(safeUrl, item.title)}
                    title={`Copy ${item.title} URL`}
                    aria-label={`Copy ${item.title}`}
                    className="w-9 h-9 rounded-lg text-[#b8b8c2] hover:text-[#f4f3ef] hover:bg-white/[0.09] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Copy className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onLinkClick(item.id)}
                    aria-label={`Open ${item.title}`}
                    className="w-9 h-9 rounded-lg border border-white/[0.14] hover:border-[var(--accent)] text-[#e4e4e7] hover:accent-text flex items-center justify-center transition-colors"
                  >
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
