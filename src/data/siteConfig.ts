export interface SiteConfig {
  brandTitle: string;
  studioName: string;
  saleBadge: string;
  saleTitle: string;
  saleDates: string;
  saleSubtitle: string;
  bundleTitle: string;
  bundleSubtitle: string;
  defaultProfileName: string;
  walletBalance: string;
  giftNoteHeading: string;
  giftNoteBody: string;
  /** Always-visible strip at the very top of every page. */
  parodyRibbon: string;
  /** Shown wherever a visitor claims a game. */
  parodyClaimNote: string;
}

export const siteConfig: SiteConfig = {
  brandTitle: 'Steamed Cocoa',
  studioName: 'North Pole Dev Co.',
  saleBadge: 'WINTER SALE 2026 · GAMING GROUP EDITION',
  saleTitle: 'THE STEAMED COCOA WINTER SALE',
  saleDates: 'DECEMBER 23 — JANUARY 5',
  saleSubtitle:
    'Four handcrafted worlds built for the gaming group — 100% OFF forever, zero chores required, and thank you for not poisoning the cookies this year.',
  bundleTitle: 'The 2026 Gaming Group Holiday Collection',
  bundleSubtitle:
    'Claim all four custom-built worlds in one click—Souls-like arson mysteries, cozy HD-2D dog rescues, needle-felted pugs, and prehistoric carnage. Now you can conduct business!',
  defaultProfileName: 'Party Member',
  walletBalance: '$0.00',
  giftNoteHeading: 'Merry Christmas!',
  giftNoteBody:
    'Is today a chores day or a games day? Grateful to have this lil gaming group—welcome to your personal pretend Winter Sale! Browse the trailers, read the suspiciously specific archetype reviews, unwrap the bundle, and jump straight into your Stocking.',
  parodyRibbon: 'Steamed Cocoa is a holiday parody, not the real Steam. Nothing is added to your Steam account.',
  parodyClaimNote:
    'Just for fun: this stays on this page, in your browser. Your real Steam account is never touched.',
};
