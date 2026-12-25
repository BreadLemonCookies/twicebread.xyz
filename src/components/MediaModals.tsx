import {useEffect} from 'react';
import {ArrowUpRight, X} from 'lucide-react';
import type {GalleryItem, YouTubeShowcase} from '../types/profile';
import {isSafeHttpUrl, toYouTubeEmbedUrl} from '../utils/embeds';
import {SafeImage} from './SafeImage';

interface LightboxModalProps {
  item: GalleryItem | null;
  onClose: () => void;
}

export function LightboxModal({item, onClose}: LightboxModalProps) {
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#050507]/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl rounded-2xl overflow-hidden border border-white/[0.14] bg-[#0f0f13]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close lightbox"
          className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-[#070709]/80 border border-white/20 text-[#f4f3ef] hover:bg-white/[0.15] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="max-h-[70vh] overflow-hidden bg-black flex items-center justify-center">
          <SafeImage
            src={item.imageUrl}
            alt={item.title}
            className="w-full max-h-[70vh] object-contain"
            fallbackLabel={item.title}
          />
        </div>

        <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/[0.08]">
          <div>
            <h3 className="text-lg font-semibold text-[#f4f3ef]">{item.title}</h3>
            <p className="text-sm text-[#b8b8c2] mt-1">{item.caption}</p>
          </div>
          <div className="text-xs font-mono-tabular text-[#b8b8c2] whitespace-nowrap shrink-0 sm:text-right">
            <p>{item.meta}</p>
            <p className="mt-0.5">{item.date}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

interface VideoModalProps {
  open: boolean;
  youtube: YouTubeShowcase;
  onClose: () => void;
}

export function VideoModal({open, youtube, onClose}: VideoModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const embedUrl = toYouTubeEmbedUrl(youtube.videoUrl);
  const channelHref = isSafeHttpUrl(youtube.channelUrl) ? youtube.channelUrl : '#';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#050507]/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={youtube.featuredTitle}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl rounded-2xl overflow-hidden border border-white/[0.14] bg-[#0f0f13]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-white/[0.08]">
          <div className="min-w-0">
            <p className="text-xs text-[#b8b8c2] truncate">YouTube · {youtube.handle}</p>
            <h3 className="text-sm sm:text-base font-semibold text-[#f4f3ef] truncate">
              {youtube.featuredTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video player"
            className="w-9 h-9 rounded-full border border-white/[0.14] text-[#f4f3ef] hover:bg-white/[0.1] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="aspect-video w-full bg-black relative">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={youtube.featuredTitle}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <div className="relative w-full h-full flex items-center justify-center">
              <SafeImage
                src={youtube.thumbnailUrl}
                alt={youtube.featuredTitle}
                className="absolute inset-0 w-full h-full object-cover opacity-50"
                fallbackLabel={youtube.featuredTitle}
              />
              <div className="relative z-10 max-w-md mx-auto p-6 text-center rounded-2xl bg-[#070709]/88 border border-white/[0.14] backdrop-blur-md">
                <p className="text-base font-semibold text-[#f4f3ef]">{youtube.featuredTitle}</p>
                <p className="text-sm text-[#b8b8c2] mt-2 leading-relaxed">
                  {youtube.featuredSubtitle}
                </p>
                <div className="mt-5 flex items-center justify-center">
                  <a
                    href={channelHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="accent-bg px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 hover:brightness-110 transition-all"
                  >
                    <span>Watch on YouTube</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
