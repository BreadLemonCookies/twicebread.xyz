import type {GuestbookNote, HubProfile} from '../types/profile';

export const ASSET_PROFILE = '/assets/aistudio/spongebob_profile_6125a9a2.webp';
export const ASSET_BG = '/assets/aistudio/spongebobee_f5b8d0f5.webp';
export const ASSET_AVATAR = ASSET_PROFILE;
export const ASSET_HERO_BANNER = ASSET_BG;
export const ASSET_VINYL = '/src/assets/images/media_vinyl_setup_1798049177331.jpg';
export const ASSET_STILL = '/src/assets/images/media_chrome_still_1798049177721.jpg';
export const ASSET_NIGHT_DRIVE = '/src/assets/images/media_night_drive_1798049177884.jpg';

export interface SynthTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  bpm: number;
  coverUrl: string;
  chords: number[][];
}

export const SYNTH_TRACKS: SynthTrack[] = [
  {
    id: 'late-night-toast',
    title: 'Late Night Toast',
    artist: 'twicebread',
    album: 'Nocturne Tapes',
    durationSec: 194,
    bpm: 76,
    coverUrl: ASSET_VINYL,
    chords: [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [164.81, 196.0, 246.94, 293.66], // Em7
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [130.81, 164.81, 196.0, 246.94], // Cmaj7
    ],
  },
  {
    id: 'rain-on-mercer',
    title: 'Rain on Mercer',
    artist: 'twicebread',
    album: 'Nocturne Tapes',
    durationSec: 218,
    bpm: 68,
    coverUrl: ASSET_HERO_BANNER,
    chords: [
      [220.0, 261.63, 329.63, 392.0], // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 329.63], // G6
      [164.81, 196.0, 246.94, 329.63], // Em9
    ],
  },
  {
    id: 'chromium-drift',
    title: 'Chromium Drift',
    artist: 'twicebread',
    album: 'Bridge Recordings',
    durationSec: 242,
    bpm: 84,
    coverUrl: ASSET_NIGHT_DRIVE,
    chords: [
      [146.83, 185.0, 220.0, 277.18], // Dmaj7
      [123.47, 146.83, 185.0, 220.0], // Bm7
      [196.0, 246.94, 293.66, 369.99], // Gmaj7
      [164.81, 207.65, 246.94, 329.63], // Emaj/A flavor
    ],
  },
];

export const DEFAULT_PROFILE: HubProfile = {
  displayName: 'twicebread',
  handle: 'twicebread',
  location: 'Montreal · GMT-5',
  joinedYear: '2024',
  avatarUrl: ASSET_AVATAR,
  heroBannerUrl: ASSET_HERO_BANNER,
  accent: 'amber',
  bioLines: [
    'have a heavenly day !',
  ],
  manifesto:
    'Everything I listen to, ship, clip, or waste a Friday night playing — kept in one calm room without the algorithm shouting over it.',
  favorites: [
    {label: 'Daily Driver', value: 'Sennheiser HD650 · HHKB Type-S'},
    {label: 'Heavy Rotation', value: 'Ambient jazz, garage, midnight house'},
    {label: 'Currently Into', value: '35mm street film & shader sketches'},
    {label: 'Coffee Order', value: 'Double cortado, zero syrup'},
  ],
  discord: {
    username: 'twicebread',
    displayName: 'twicebread',
    customStatus: 'toasting beats after midnight',
    activityType: 'Playing',
    activityName: 'Cyberpunk 2077',
    activityDetail: 'Dogtown · Free roam',
    startedMinutesAgo: 42,
    serverName: 'gvraa',
    serverMembers: 'discord.gg/gvraa',
    serverInvite: 'https://discord.gg/gvraa',
    badges: ['Nitro', 'Early Supporter', 'Server Booster'],
  },
  youtube: {
    channelName: 'twicebread',
    handle: '@twicebread',
    channelUrl: 'https://youtube.com',
    subscribers: '',
    featuredTitle: '',
    featuredSubtitle: '',
    featuredDate: '',
    featuredViews: '',
    featuredDuration: '',
    videoUrl: '',
    thumbnailUrl: ASSET_NIGHT_DRIVE,
  },
  spotify: {
    profileName: 'twicebread',
    profileUrl: 'https://open.spotify.com/user/31du7wzhtvvmjkf5ry7ynjyfyrw4',
    embedUrl: '',
    mode: 'synth',
    favoritePlaylist: 'Spotify Profile',
    monthlyMood: 'Late-night rotations, ambient tracks, and saved playlists.',
  },
  githubHighlight: {
    username: 'twicebread',
    repoName: '',
    description: '',
    language: '',
    stars: '',
    url: '',
  },
  steamHighlight: {
    username: 'twicebread',
    friendCode: '',
    recentGame: '',
    hoursPlayed: '',
    totalGames: '',
    url: '',
  },
  links: [
    {
      id: 'link-discord',
      platform: 'discord',
      title: 'Discord',
      handle: 'users/919331428737622026',
      subtitle: 'Discord profile · Server Executive',
      url: 'https://discord.com/users/919331428737622026',
      category: 'Social',
      metric: 'Direct profile',
      copyOnly: false,
      clicks: 0,
      visible: true,
    },
    {
      id: 'link-spotify',
      platform: 'spotify',
      title: 'Spotify',
      handle: '31du7wzhtvvmjkf5ry7ynjyfyrw4',
      subtitle: 'Saved playlists & listening profile',
      url: 'https://open.spotify.com/user/31du7wzhtvvmjkf5ry7ynjyfyrw4',
      category: 'Music & Video',
      metric: 'Open Spotify',
      clicks: 0,
      visible: true,
    },
    {
      id: 'link-roblox',
      platform: 'roblox',
      title: 'Roblox',
      handle: 'users/7890760467',
      subtitle: 'Roblox player profile & favorites',
      url: 'https://www.roblox.com/users/7890760467/profile',
      category: 'Gaming',
      metric: 'Open profile',
      clicks: 0,
      visible: true,
    },
  ],
  gallery: [
    {
      id: 'gal-1',
      title: 'Wanted Maniac',
      caption: 'The iconic squinting stare next to the poster — main backdrop of the twicebread hub.',
      meta: 'Backdrop · Full-Bleed',
      date: 'Pinned',
      imageUrl: ASSET_BG,
      span: 'wide',
    },
    {
      id: 'gal-2',
      title: 'Noir Detective',
      caption: 'Monochrome fedora and rain — flipping a coin while the late-night playlist runs.',
      meta: 'Profile · Monochrome',
      date: 'Pinned',
      imageUrl: ASSET_PROFILE,
      span: 'square',
    },
    {
      id: 'gal-3',
      title: 'Warm Desk Session',
      caption: 'Matte turntable, tungsten lamp, and two hours of uninterrupted listening.',
      meta: '50mm · f/1.8 · ISO 800',
      date: 'Nov 2026',
      imageUrl: ASSET_VINYL,
      span: 'square',
    },
    {
      id: 'gal-4',
      title: 'Suspension Bridge Crossing',
      caption: 'Frame grab from the 3am bridge edit featured on the YouTube hub.',
      meta: '28mm · f/2.2 · Film Grade',
      date: 'Oct 2026',
      imageUrl: ASSET_NIGHT_DRIVE,
      span: 'wide',
    },
  ],
};

export const DEFAULT_GUESTBOOK: GuestbookNote[] = [];

export const ACCENT_OPTIONS: {id: HubProfile['accent']; label: string; swatch: string}[] = [
  {id: 'amber', label: 'Amber', swatch: '#e89d42'},
  {id: 'crimson', label: 'Crimson', swatch: '#e5485d'},
  {id: 'cobalt', label: 'Cobalt', swatch: '#4c8dff'},
  {id: 'moss', label: 'Moss', swatch: '#9dd84a'},
  {id: 'chrome', label: 'Chrome', swatch: '#e4e4e7'},
];
