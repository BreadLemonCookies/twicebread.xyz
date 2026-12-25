export type AccentTheme = 'amber' | 'crimson' | 'cobalt' | 'moss' | 'chrome';

export type PlatformKind =
  | 'discord'
  | 'youtube'
  | 'spotify'
  | 'github'
  | 'steam'
  | 'twitch'
  | 'x'
  | 'instagram'
  | 'tiktok'
  | 'soundcloud'
  | 'roblox'
  | 'letterboxd'
  | 'website'
  | 'custom';

export type LinkCategory = 'Social' | 'Music & Video' | 'Gaming' | 'Projects';

export interface ProfileLinkItem {
  id: string;
  platform: PlatformKind;
  title: string;
  handle: string;
  subtitle: string;
  url: string;
  category: LinkCategory;
  metric?: string;
  copyOnly?: boolean;
  clicks: number;
  visible: boolean;
}

export interface DiscordProfile {
  username: string;
  displayName: string;
  customStatus: string;
  activityType: 'Playing' | 'Listening to' | 'Watching' | 'Building';
  activityName: string;
  activityDetail: string;
  startedMinutesAgo: number;
  serverName: string;
  serverMembers: string;
  serverInvite: string;
  badges: string[];
}

export interface YouTubeShowcase {
  channelName: string;
  handle: string;
  channelUrl: string;
  subscribers: string;
  featuredTitle: string;
  featuredSubtitle: string;
  featuredDate: string;
  featuredViews: string;
  featuredDuration: string;
  videoUrl: string;
  thumbnailUrl: string;
}

export interface SpotifyShowcase {
  profileName: string;
  profileUrl: string;
  embedUrl: string;
  mode: 'synth' | 'embed';
  favoritePlaylist: string;
  monthlyMood: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  meta: string;
  date: string;
  imageUrl: string;
  span: 'wide' | 'square';
}

export interface GuestbookNote {
  id: string;
  authorHandle: string;
  message: string;
  timestamp: string;
  adminReply?: string;
  adminRepliedAt?: string;
  pinned?: boolean;
  likesCount: number;
  ownerLiked?: boolean;
}

export interface GuestbookSettings {
  postingOpen: boolean;
  announcement: string;
}

export interface HubProfile {
  displayName: string;
  handle: string;
  location: string;
  joinedYear: string;
  avatarUrl: string;
  heroBannerUrl: string;
  accent: AccentTheme;
  bioLines: string[];
  manifesto: string;
  favorites: { label: string; value: string }[];
  discord: DiscordProfile;
  youtube: YouTubeShowcase;
  spotify: SpotifyShowcase;
  links: ProfileLinkItem[];
  gallery: GalleryItem[];
  githubHighlight: {
    username: string;
    repoName: string;
    description: string;
    language: string;
    stars: string;
    url: string;
  };
  steamHighlight: {
    username: string;
    friendCode: string;
    recentGame: string;
    hoursPlayed: string;
    totalGames: string;
    url: string;
  };
}
