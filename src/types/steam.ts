export interface GameAboutSection {
  heading: string;
  body: string;
  bullets?: string[];
}

export interface GameSystemSpec {
  os: string;
  processor: string;
  memory: string;
  graphics: string;
  storage: string;
  additionalNotes?: string;
}

export interface GameReview {
  id: string;
  author: string;
  avatarInitials: string;
  avatarColor: string;
  hoursOnRecord: string;
  recommended: boolean;
  datePosted: string;
  body: string;
  helpfulCount: number;
  funnyCount: number;
}

export interface GamePatchNote {
  id: string;
  version: string;
  date: string;
  title: string;
  summary: string;
  highlights: string[];
  badge?: string;
}

export interface GameActivityEntry {
  id: string;
  date: string;
  author: string;
  type: 'release' | 'update' | 'milestone' | 'note';
  title: string;
  detail: string;
}

export interface GameControlBinding {
  input: string;
  action: string;
}

export interface GameAssets {
  /** 1920x620 (or 3840x1240) artwork-only wide hero banner (NO text) */
  hero: string;
  /** Transparent PNG or SVG game logo overlaid on Library Hero */
  logo: string;
  /** 600x900 (2:3 vertical) Library Home shelf cover */
  libraryCapsule: string;
  /** 920x430 Store page top-right & Recent Games capsule */
  header: string;
  /** 1232x706 Winter Sale Featured Carousel main capsule */
  mainCapsule: string;
  /** 462x174 Store compact list / search thumbnail */
  smallCapsule: string;
  /** 64x64 crisp Library sidebar icon */
  icon: string;
  /** Optional 20-40s 16:9 trailer video (MP4/WebM) */
  trailer?: string;
  /** Poster frame for trailer */
  trailerPoster?: string;
  /** Optional multiple trailers shown in the Store Page carousel (e.g. comparing cuts) */
  trailers?: Array<{
    src: string;
    poster?: string;
    label: string;
  }>;
  /** 16:9 real gameplay screenshots */
  screenshots: string[];
  /** Lightweight 360x202 thumbnails for fast storefront/strip rendering */
  screenshotThumbs?: string[];
}

export interface GameManifest {
  slug: string;
  appId: number;
  title: string;
  subtitle?: string;
  tagline: string;
  /** Hosted URL of the playable web game */
  playUrl: string;
  /** If false, clicking PLAY opens a new tab directly instead of iframe overlay */
  embedAllowed?: boolean;
  /** True if the game can't be played by touch, so phone visitors see a "Best on a computer" notice */
  needsComputer?: boolean;
  developer: string;
  publisher: string;
  releaseDate: string;
  originalPrice: number;
  discountPercent: number;
  installSizeMB: number;
  accentColor: string;
  genres: string[];
  tags: string[];
  features: string[];
  reviewSummary: 'Overwhelmingly Positive' | 'Very Positive' | 'Mostly Positive';
  reviewCount: number;
  positivePercent: number;
  shortDescription: string;
  aboutSections: GameAboutSection[];
  systemRequirements: {
    minimum: GameSystemSpec;
    recommended: GameSystemSpec;
  };
  reviews: GameReview[];
  patchNotes: GamePatchNote[];
  activityEntries: GameActivityEntry[];
  controls: GameControlBinding[];
  logoPosition?: 'bottom-left' | 'center-left';
  featuredOrder?: number;
  assets: GameAssets;
}

export interface PlaySession {
  slug: string;
  startedAt: string;
  durationSeconds: number;
}

export interface PersistedSteamState {
  profileName: string;
  claimedSlugs: string[];
  installedSlugs: string[];
  favoriteSlugs: string[];
  playtimeSeconds: Record<string, number>;
  lastPlayedAt: Record<string, string>;
  recentSessions: PlaySession[];
  snowEnabled: boolean;
  unlockedAchievements: string[];
  achievementUnlockedAt: Record<string, string>;
}

export interface ActiveDownload {
  slug: string;
  title: string;
  icon: string;
  totalMB: number;
  downloadedMB: number;
  progress: number; // 0 to 100
  speedMBps: number;
}

export type ActiveRoute =
  | { view: 'store-home' }
  | { view: 'store-game'; slug: string }
  | { view: 'library-home' }
  | { view: 'library-game'; slug: string };
