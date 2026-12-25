import {useState} from 'react';
import {ImageOff} from 'lucide-react';
import {isSafeImageSrc} from '../utils/embeds';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({src, alt, className = '', fallbackLabel}: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const valid = isSafeImageSrc(src) && failedSrc !== src;

  if (!valid) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#191922] via-[#111116] to-[#0a0a0d] text-[#6e6e78] ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-5 h-5 opacity-60" aria-hidden="true" />
        {fallbackLabel && (
          <span className="text-xs font-medium text-[#9a9aa3] px-4 text-center truncate max-w-full">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
}
