import type { PersistedSteamState } from '../types/steam';

export type AchievementScope =
  | 'launcher'
  | 'ashfall'
  | 'cloverbrook-pack'
  | 'smush-island'
  | 'sickleclaw';

export interface CrossGameSnapshot {
  cloverbrook: {
    hasSave: boolean;
    dogsRescued: number;
    heartEvents: number;
    bridgeRepaired: boolean;
    donatedCount: number;
    secretNotes: number;
    attendedFestivals: number;
    bakedCount: number;
    renown: number;
  };
  smush: {
    hasSave: boolean;
    bells: number;
    houseUpgraded: boolean;
    homeTier: number;
    donations: number;
    visitedIslands: number;
    completedIslands: number;
    gachaSpinsToday: number;
    holidayClaimedCount: number;
    recruitedCount: number;
  };
  ashfall: {
    hasSave: boolean;
    level: number;
    cluesCount: number;
    fiend: boolean;
    bell: boolean;
    deaths: number;
    elapsed: number;
    bestVigils: number;
    bestTimeSeconds: number | null;
  };
  sickleclaw: {
    hasSave: boolean;
    kills: number;
    teethEver: number;
    evoCount: number;
    won: boolean;
    bestTime: number;
    bestKills: number;
    bestLevel: number;
  };
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  scope: AchievementScope;
  scopeLabel: string;
  badgeEmoji: string;
  check: (
    snapshot: CrossGameSnapshot,
    launcher: PersistedSteamState,
    totalGames: number,
  ) => boolean;
}

export const CROSS_GAME_STORAGE_KEYS = new Set([
  'cloverbrook_pack_save_v2',
  'smush_island_save_v1',
  'ashfall.case.1',
  'sickleclaw1',
]);

export function isCrossGameStorageKey(key: string | null): boolean {
  if (!key) return true; // storage.clear()
  return CROSS_GAME_STORAGE_KEYS.has(key) || key.startsWith('ashfall.best.');
}

function safeParseJson<T = Record<string, unknown>>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function readCrossGameSnapshot(): CrossGameSnapshot {
  // 1. Cloverbrook Pack (`cloverbrook_pack_save_v2`)
  const cb = safeParseJson<Record<string, unknown>>('cloverbrook_pack_save_v2');
  const cbDogs = cb?.dogs && typeof cb.dogs === 'object' ? Object.values(cb.dogs as Record<string, { rescued?: boolean }>) : [];
  const cbVillagers =
    cb?.villagers && typeof cb.villagers === 'object'
      ? Object.values(cb.villagers as Record<string, { seenHeartEvents?: unknown[] }>)
      : [];
  const worldFlags =
    cb?.worldFlags && typeof cb.worldFlags === 'object'
      ? (cb.worldFlags as { bridgeRepaired?: boolean })
      : undefined;

  const cloverbrook = {
    hasSave: Boolean(cb),
    dogsRescued: cbDogs.filter((d) => Boolean(d?.rescued)).length,
    heartEvents: cbVillagers.reduce(
      (sum, v) => sum + (Array.isArray(v?.seenHeartEvents) ? v.seenHeartEvents.length : 0),
      0,
    ),
    bridgeRepaired: Boolean(cb?.bridgeRepaired || worldFlags?.bridgeRepaired),
    donatedCount:
      (Array.isArray(cb?.donatedArtifacts) ? cb.donatedArtifacts.length : 0) +
      (Array.isArray(cb?.donatedRelics) ? cb.donatedRelics.length : 0),
    secretNotes: Array.isArray(cb?.foundSecretNotes) ? cb.foundSecretNotes.length : 0,
    attendedFestivals: Array.isArray(cb?.attendedFestivals) ? cb.attendedFestivals.length : 0,
    bakedCount: typeof cb?.bakedCount === 'number' ? cb.bakedCount : 0,
    renown: typeof cb?.renown === 'number' ? cb.renown : 0,
  };

  // 2. Smush Island (`smush_island_save_v1`)
  const si = safeParseJson<Record<string, unknown>>('smush_island_save_v1');
  const siLoan =
    si?.loan && typeof si.loan === 'object'
      ? (si.loan as { houseUpgraded?: boolean })
      : undefined;
  const siCollection =
    si?.collection && typeof si.collection === 'object'
      ? (si.collection as { artDonations?: unknown[] })
      : undefined;

  const smush = {
    hasSave: Boolean(si),
    bells: typeof si?.bells === 'number' ? si.bells : 0,
    houseUpgraded: Boolean(siLoan?.houseUpgraded),
    homeTier: typeof si?.homeTier === 'number' ? si.homeTier : 0,
    donations:
      (Array.isArray(si?.museumDonations) ? si.museumDonations.length : 0) +
      (Array.isArray(siCollection?.artDonations) ? siCollection.artDonations.length : 0),
    visitedIslands: Array.isArray(si?.visitedIslands) ? si.visitedIslands.length : 1,
    completedIslands: Array.isArray(si?.completedIslands) ? si.completedIslands.length : 0,
    gachaSpinsToday: typeof si?.gachaSpinsToday === 'number' ? si.gachaSpinsToday : 0,
    holidayClaimedCount: Array.isArray(si?.holidayClaimedIds)
      ? si.holidayClaimedIds.length
      : 0,
    recruitedCount: Array.isArray(si?.recruitedVillagers)
      ? si.recruitedVillagers.length
      : 0,
  };

  // 3. Ashfall (`ashfall.case.1` + `ashfall.best.<level>`)
  const af = safeParseJson<Record<string, unknown>>('ashfall.case.1');
  const cluesMask = typeof af?.clues === 'number' ? af.clues : 0;
  const cluesCount = (cluesMask & 1) + ((cluesMask >> 1) & 1) + ((cluesMask >> 2) & 1);
  let bestVigils = 0;
  let bestTimeSeconds: number | null = null;
  if (typeof window !== 'undefined') {
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith('ashfall.best.')) {
          const val = Number(window.localStorage.getItem(k));
          if (Number.isFinite(val) && val > 0) {
            bestVigils += 1;
            bestTimeSeconds = bestTimeSeconds === null ? val : Math.min(bestTimeSeconds, val);
          }
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }

  const ashfall = {
    hasSave: Boolean(af) || bestVigils > 0,
    level: typeof af?.level === 'number' ? af.level : 1,
    cluesCount,
    fiend: af?.fiend === true,
    bell: af?.bell === true,
    deaths: typeof af?.deaths === 'number' ? af.deaths : 0,
    elapsed: typeof af?.elapsed === 'number' ? af.elapsed : 0,
    bestVigils,
    bestTimeSeconds,
  };

  // 4. Sickleclaw (`sickleclaw1` -> `.meta`)
  const scRaw = safeParseJson<{ meta?: Record<string, unknown> }>('sickleclaw1');
  const meta = scRaw?.meta && typeof scRaw.meta === 'object' ? scRaw.meta : null;
  const evos =
    meta?.evos && typeof meta.evos === 'object'
      ? Object.values(meta.evos as Record<string, unknown>).filter(Boolean).length
      : 0;
  const goals =
    meta?.goals && typeof meta.goals === 'object'
      ? (meta.goals as { win?: unknown })
      : undefined;
  const best =
    meta?.best && typeof meta.best === 'object'
      ? (meta.best as { time?: number; kills?: number; level?: number })
      : undefined;

  const sickleclaw = {
    hasSave: Boolean(meta),
    kills: typeof meta?.kills === 'number' ? meta.kills : 0,
    teethEver: typeof meta?.teethEver === 'number' ? meta.teethEver : 0,
    evoCount: evos,
    won: Boolean(goals?.win),
    bestTime: typeof best?.time === 'number' ? best.time : 0,
    bestKills: typeof best?.kills === 'number' ? best.kills : 0,
    bestLevel: typeof best?.level === 'number' ? best.level : 0,
  };

  return { cloverbrook, smush, ashfall, sickleclaw };
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'unwrapped-gift',
    title: 'Unwrapped a Gift!',
    description:
      'Claim the 2026 Holiday Collection Bundle in the Winter Sale (yes, AI helped a little).',
    scope: 'launcher',
    scopeLabel: 'Holiday Launcher',
    badgeEmoji: '🎁',
    check: (_snap, launcher, totalGames) =>
      totalGames > 0 && launcher.claimedSlugs.length >= totalGames,
  },
  {
    id: 'now-i-can-conduct-business',
    title: 'Now I Can Conduct Business!',
    description:
      'Install all 4 games in your pretend Library and launch your first Holiday session.',
    scope: 'launcher',
    scopeLabel: 'Holiday Launcher',
    badgeEmoji: '📄',
    check: (_snap, launcher, totalGames) =>
      totalGames > 0 &&
      launcher.installedSlugs.length >= totalGames &&
      Object.keys(launcher.lastPlayedAt).length >= 1,
  },
  {
    id: 'prayer-gt-spells',
    title: 'Prayer > Spells',
    description:
      'Uncover Case Evidence in St. Jude Parish or survive a Practice Vigil against the Ash Fiend.',
    scope: 'ashfall',
    scopeLabel: 'Ashfall',
    badgeEmoji: '🕯️',
    check: (snap) =>
      snap.ashfall.cluesCount >= 1 ||
      snap.ashfall.bestVigils > 0 ||
      snap.ashfall.fiend ||
      snap.ashfall.bell ||
      snap.ashfall.level > 1,
  },
  {
    id: 'asterisk-victory',
    title: 'Asterisk Victory *',
    description:
      'Fell the Ash Fiend—even if it took one small shift in strategy and 3 hours of redoing the fight.',
    scope: 'ashfall',
    scopeLabel: 'Ashfall',
    badgeEmoji: '🔥',
    check: (snap) =>
      snap.ashfall.fiend ||
      snap.ashfall.bell ||
      snap.ashfall.level > 1 ||
      snap.ashfall.bestVigils > 0,
  },
  {
    id: 'escaped-indiana',
    title: 'Escaped Indiana',
    description:
      'Silence the Bell Keeper or ascend into New Game Plus beyond the worst realm encountered so far.',
    scope: 'ashfall',
    scopeLabel: 'Ashfall',
    badgeEmoji: '🔔',
    check: (snap) => snap.ashfall.bell || snap.ashfall.level > 1,
  },
  {
    id: 'un-poisoned-cookies',
    title: 'Un-Poisoned Cookies',
    description:
      'Bake cottage treats, attend a valley festival, or rescue 2 pups in Cloverbrook Pack with zero poisoned cookies.',
    scope: 'cloverbrook-pack',
    scopeLabel: 'Cloverbrook Pack',
    badgeEmoji: '🍪',
    check: (snap) =>
      snap.cloverbrook.bakedCount >= 1 ||
      snap.cloverbrook.attendedFestivals >= 1 ||
      snap.cloverbrook.dogsRescued >= 2,
  },
  {
    id: 'on-the-verge-of-being-friends',
    title: 'On the Verge of Being Friends',
    description:
      'Repair Suspicion Bridge or witness a villager Heart Event in Cloverbrook Valley.',
    scope: 'cloverbrook-pack',
    scopeLabel: 'Cloverbrook Pack',
    badgeEmoji: '🌉',
    check: (snap) =>
      snap.cloverbrook.bridgeRepaired || snap.cloverbrook.heartEvents >= 1,
  },
  {
    id: 'certified-noice',
    title: 'Certified Noice',
    description:
      'Donate 2 Restoration Hall curios, uncover a Secret Trail Note, or rescue 2 lost dogs.',
    scope: 'cloverbrook-pack',
    scopeLabel: 'Cloverbrook Pack',
    badgeEmoji: '✨',
    check: (snap) =>
      snap.cloverbrook.donatedCount >= 2 ||
      snap.cloverbrook.secretNotes >= 1 ||
      snap.cloverbrook.dogsRescued >= 2,
  },
  {
    id: 'praise-the-flying-pig-dog',
    title: 'Praise the Flying Pig-Dog!',
    description:
      'Upgrade your Smush Island home, recruit a smush-faced villager, or fly to a new island.',
    scope: 'smush-island',
    scopeLabel: 'Smush Island',
    badgeEmoji: '🐶',
    check: (snap) =>
      snap.smush.houseUpgraded ||
      snap.smush.homeTier >= 1 ||
      snap.smush.recruitedCount >= 1 ||
      snap.smush.visitedIslands >= 2,
  },
  {
    id: 'most-popular-in-the-gaming-group',
    title: 'Most Popular in the Gaming Group',
    description:
      'Spin the Smush Mart Gacha, claim a Winter Gift Exchange prize, or donate 2 museum relics.',
    scope: 'smush-island',
    scopeLabel: 'Smush Island',
    badgeEmoji: '🏆',
    check: (snap) =>
      snap.smush.gachaSpinsToday >= 1 ||
      snap.smush.holidayClaimedCount >= 1 ||
      snap.smush.donations >= 2,
  },
  {
    id: 'the-graphics-are-unreal',
    title: 'The Graphics Are Unreal!',
    description:
      'Explore 2+ islands, complete an island tour, or amass 1,000+ Bells in needle-felted 3D.',
    scope: 'smush-island',
    scopeLabel: 'Smush Island',
    badgeEmoji: '📸',
    check: (snap) =>
      snap.smush.visitedIslands >= 2 ||
      snap.smush.completedIslands >= 1 ||
      snap.smush.bells >= 1000,
  },
  {
    id: 'salted-with-danger',
    title: 'Salted With Danger',
    description:
      'Rack up 50+ prehistoric kills or bank 25+ Teeth in Sickleclaw.',
    scope: 'sickleclaw',
    scopeLabel: 'Sickleclaw',
    badgeEmoji: '🥜',
    check: (snap) =>
      snap.sickleclaw.kills >= 50 ||
      snap.sickleclaw.bestKills >= 50 ||
      snap.sickleclaw.teethEver >= 25,
  },
  {
    id: 'stop-calling-them-episodes',
    title: 'Stop Calling Them Episodes',
    description:
      'Survive 60+ seconds in a Sickleclaw run, reach Level 5, or trigger a weapon evolution.',
    scope: 'sickleclaw',
    scopeLabel: 'Sickleclaw',
    badgeEmoji: '🦖',
    check: (snap) =>
      snap.sickleclaw.bestTime >= 60 ||
      snap.sickleclaw.evoCount >= 1 ||
      snap.sickleclaw.bestLevel >= 5,
  },
  {
    id: 'sauropods-with-hair',
    title: 'Sauropods With Hair? I Think Not',
    description:
      'Reach Level 8+, unlock 2+ weapon evolutions, or win a Sickleclaw campaign run.',
    scope: 'sickleclaw',
    scopeLabel: 'Sickleclaw',
    badgeEmoji: '🦴',
    check: (snap) =>
      snap.sickleclaw.won ||
      snap.sickleclaw.evoCount >= 2 ||
      snap.sickleclaw.bestLevel >= 8 ||
      snap.sickleclaw.kills >= 300,
  },
];

export function evaluateAchievements(
  snapshot: CrossGameSnapshot,
  launcher: PersistedSteamState,
  totalGames: number,
): string[] {
  const earned: string[] = [];
  for (const ach of ACHIEVEMENTS) {
    if (ach.check(snapshot, launcher, totalGames)) {
      earned.push(ach.id);
    }
  }
  return earned;
}
