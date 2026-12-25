export function isSafeHttpUrl(raw: string): boolean {
  if (!raw || !raw.trim()) return false;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafeImageSrc(raw: string): boolean {
  if (!raw || !raw.trim()) return false;
  const trimmed = raw.trim();
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) return true;
  if (trimmed.startsWith('data:image/')) return true;
  return isSafeHttpUrl(trimmed);
}

export function parseYouTubeId(raw: string): string | null {
  if (!raw || !raw.trim()) return null;
  const trimmed = raw.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = url.pathname.slice(1).split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      const v = url.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = url.pathname.split('/').filter(Boolean);
      const embedIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts' || p === 'live');
      if (embedIdx >= 0 && parts[embedIdx + 1] && /^[a-zA-Z0-9_-]{11}$/.test(parts[embedIdx + 1])) {
        return parts[embedIdx + 1];
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function toYouTubeEmbedUrl(raw: string): string | null {
  const id = parseYouTubeId(raw);
  if (!id) return null;
  return `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`;
}

export function toYouTubeThumbUrl(raw: string): string | null {
  const id = parseYouTubeId(raw);
  if (!id) return null;
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

export function toSpotifyEmbedUrl(raw: string): string | null {
  if (!raw || !raw.trim()) return null;
  const trimmed = raw.trim();
  try {
    const url = new URL(trimmed);
    if (!url.hostname.includes('spotify.com')) return null;
    const parts = url.pathname.split('/').filter(Boolean);
    const cleanParts = parts[0] === 'embed' ? parts.slice(1) : parts;
    // Strip optional locale prefix like intl-en
    const startIdx = cleanParts[0]?.startsWith('intl-') ? 1 : 0;
    const kind = cleanParts[startIdx];
    const id = cleanParts[startIdx + 1];
    if (!kind || !id) return null;
    if (!['track', 'album', 'playlist', 'artist', 'episode', 'show'].includes(kind)) return null;
    if (!/^[a-zA-Z0-9]+$/.test(id)) return null;
    return `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator&theme=0`;
  } catch {
    return null;
  }
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatElapsed(minutes: number): string {
  const safe = Math.max(1, Math.floor(minutes));
  if (safe < 60) return `${safe}m elapsed`;
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return `${h}h ${m}m elapsed`;
}
