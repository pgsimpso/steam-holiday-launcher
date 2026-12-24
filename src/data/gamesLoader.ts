import type { GameManifest } from '../types/steam';

const gameModules = import.meta.glob<GameManifest>('./games/*.json', {
  eager: true,
  import: 'default',
});

export const allGames: GameManifest[] = Object.values(gameModules).sort((a, b) => {
  const orderA = a.featuredOrder ?? 999;
  const orderB = b.featuredOrder ?? 999;
  if (orderA !== orderB) return orderA - orderB;
  return a.title.localeCompare(b.title);
});

export function getGameBySlug(slug: string): GameManifest | undefined {
  return allGames.find((g) => g.slug === slug);
}
