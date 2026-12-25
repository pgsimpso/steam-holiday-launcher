import React from 'react';
import { CheckCircle2, Gift, Sparkles } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';

interface HolidayBannerArtProps {
  profileName: string;
  totalGames: number;
  claimedCount: number;
  onClaimAll: () => void;
  onOpenLibrary: () => void;
}

const STRING_BULBS = [
  { x: 35, y: 24, color: '#ff4d5a', delay: '0s', dur: '2.1s' },
  { x: 92, y: 39, color: '#ffd166', delay: '0.4s', dur: '2.6s' },
  { x: 152, y: 45, color: '#4ce0b3', delay: '0.8s', dur: '2.3s' },
  { x: 214, y: 38, color: '#58b8ff', delay: '0.2s', dur: '2.9s' },
  { x: 274, y: 24, color: '#ff9f43', delay: '1.1s', dur: '2.2s' },
  { x: 334, y: 38, color: '#ff4d5a', delay: '0.5s', dur: '2.5s' },
  { x: 396, y: 46, color: '#ffd166', delay: '1.3s', dur: '2.0s' },
  { x: 458, y: 39, color: '#4ce0b3', delay: '0.3s', dur: '2.7s' },
  { x: 520, y: 23, color: '#58b8ff', delay: '0.9s', dur: '2.4s' },
  { x: 582, y: 38, color: '#ff9f43', delay: '0.1s', dur: '2.6s' },
  { x: 644, y: 46, color: '#ff4d5a', delay: '0.7s', dur: '2.2s' },
  { x: 706, y: 39, color: '#ffd166', delay: '1.2s', dur: '2.8s' },
  { x: 768, y: 24, color: '#4ce0b3', delay: '0.4s', dur: '2.1s' },
  { x: 830, y: 39, color: '#58b8ff', delay: '1.0s', dur: '2.5s' },
  { x: 892, y: 46, color: '#ff9f43', delay: '0.2s', dur: '2.3s' },
  { x: 954, y: 38, color: '#ff4d5a', delay: '0.8s', dur: '2.7s' },
  { x: 1016, y: 24, color: '#ffd166', delay: '0.5s', dur: '2.0s' },
  { x: 1078, y: 39, color: '#4ce0b3', delay: '1.4s', dur: '2.6s' },
  { x: 1140, y: 45, color: '#58b8ff', delay: '0.3s', dur: '2.4s' },
  { x: 1200, y: 36, color: '#ff4d5a', delay: '0.9s', dur: '2.2s' },
  { x: 1254, y: 23, color: '#ffd166', delay: '0.6s', dur: '2.5s' },
];

const STARS = [
  { x: 74, y: 74, r: 1.5 },
  { x: 148, y: 98, r: 1.1 },
  { x: 222, y: 68, r: 1.8 },
  { x: 310, y: 104, r: 1.2 },
  { x: 404, y: 72, r: 1.6 },
  { x: 492, y: 92, r: 1.1 },
  { x: 576, y: 66, r: 1.7 },
  { x: 678, y: 82, r: 1.3 },
  { x: 780, y: 66, r: 1.8 },
  { x: 866, y: 95, r: 1.2 },
  { x: 960, y: 74, r: 1.5 },
  { x: 1094, y: 64, r: 1.4 },
  { x: 1218, y: 82, r: 1.6 },
];

function PineTree({
  x,
  y,
  scale = 1,
  fill = '#123e3a',
  snow = '#e4f4ff',
}: {
  x: number;
  y: number;
  scale?: number;
  fill?: string;
  snow?: string;
}) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <rect x="-5" y="42" width="10" height="18" fill="#4f3322" rx="1" />
      <polygon points="0,-46 -26,0 26,0" fill={fill} />
      <polygon points="0,-24 -34,24 34,24" fill={fill} />
      <polygon points="0,0 -40,46 40,46" fill={fill} />
      {/* Snow caps */}
      <polygon points="0,-46 -12,-24 -5,-22 0,-27 6,-22 12,-24" fill={snow} opacity="0.92" />
      <polygon points="-24,0 -14,-11 -6,-5 0,-11 7,-5 15,-11 24,0 12,-2 0,3 -12,-2" fill={snow} opacity="0.82" />
      <polygon points="-32,24 -20,13 -9,19 0,13 10,19 21,13 32,24 16,21 0,26 -16,21" fill={snow} opacity="0.78" />
    </g>
  );
}

function DecoratedChristmasTree({
  x,
  y,
  scale = 1,
}: {
  x: number;
  y: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Trunk */}
      <rect x="-7" y="54" width="14" height="22" fill="#593620" rx="2" />
      {/* Layered evergreen boughs */}
      <polygon points="0,-58 -28,-6 28,-6" fill="#135c43" />
      <polygon points="0,-34 -40,24 40,24" fill="#104f3a" />
      <polygon points="0,-6 -50,58 50,58" fill="#0d4231" />
      {/* Soft snow dusting */}
      <polygon points="0,-58 -11,-37 -4,-34 0,-39 5,-34 11,-37" fill="#eef8ff" opacity="0.9" />
      {/* Golden garlands */}
      <path d="M-20,-10 Q0,4 22,-12" fill="none" stroke="#ffd166" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
      <path d="M-32,18 Q0,35 34,16" fill="none" stroke="#ffd166" strokeWidth="2.6" strokeLinecap="round" opacity="0.9" />
      <path d="M-42,46 Q0,62 43,44" fill="none" stroke="#ffd166" strokeWidth="2.8" strokeLinecap="round" opacity="0.9" />
      {/* Glowing Ornaments */}
      <circle cx="-11" cy="-22" r="4.2" fill="#ff4d5a" className="holiday-bulb" />
      <circle cx="12" cy="-16" r="4" fill="#58b8ff" className="holiday-bulb" />
      <circle cx="-20" cy="10" r="4.5" fill="#ffd166" className="holiday-bulb" />
      <circle cx="4" cy="6" r="4.2" fill="#ff4d5a" className="holiday-bulb" />
      <circle cx="24" cy="14" r="4.4" fill="#4ce0b3" className="holiday-bulb" />
      <circle cx="-28" cy="39" r="4.8" fill="#58b8ff" className="holiday-bulb" />
      <circle cx="-6" cy="36" r="4.6" fill="#ff9f43" className="holiday-bulb" />
      <circle cx="16" cy="40" r="4.8" fill="#ff4d5a" className="holiday-bulb" />
      <circle cx="33" cy="48" r="4.2" fill="#ffd166" className="holiday-bulb" />
      {/* Shining 5-point Star Topper */}
      <g transform="translate(0, -64)">
        <circle cx="0" cy="0" r="13" fill="#ffd166" opacity="0.28" />
        <polygon
          points="0,-11 3,-3.5 11,-3.5 4.6,1.5 7,9.5 0,4.8 -7,9.5 -4.6,1.5 -11,-3.5 -3,-3.5"
          fill="#ffe47a"
          stroke="#ffb703"
          strokeWidth="0.8"
        />
      </g>
    </g>
  );
}

function WrappedPresent({
  x,
  y,
  w,
  h,
  boxColor,
  ribbonColor,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  boxColor: string;
  ribbonColor: string;
}) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x="0" y="0" width={w} height={h} rx="2" fill={boxColor} />
      <rect x={w / 2 - 2.5} y="0" width="5" height={h} fill={ribbonColor} />
      <rect x="0" y={h / 2 - 2} width={w} height="4.5" fill={ribbonColor} />
      <ellipse cx={w / 2 - 4} cy="-2" rx="4.5" ry="2.5" fill={ribbonColor} transform={`rotate(-22 ${w / 2 - 4} -2)`} />
      <ellipse cx={w / 2 + 4} cy="-2" rx="4.5" ry="2.5" fill={ribbonColor} transform={`rotate(22 ${w / 2 + 4} -2)`} />
    </g>
  );
}

function FlyingReindeer({
  x,
  y,
  isRudolph = false,
}: {
  x: number;
  y: number;
  isRudolph?: boolean;
}) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Antlers */}
      <path d="M12,-10 L15,-19 M15,-15 L19,-18 M14,-15 L11,-19" stroke="#d4a373" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M16,-10 L21,-18 M19,-15 L23,-15" stroke="#d4a373" strokeWidth="1.6" strokeLinecap="round" />
      {/* Body & neck */}
      <ellipse cx="0" cy="0" rx="13" ry="6.5" fill="#8b5a34" />
      <path d="M8,-3 L15,-10 L19,-8 L13,1 Z" fill="#8b5a34" />
      {/* Head */}
      <ellipse cx="18" cy="-8" rx="6.5" ry="4" fill="#9c663b" />
      {/* Tail */}
      <ellipse cx="-13" cy="-2" rx="3" ry="2" fill="#f3e6d3" />
      {/* Legs leaping */}
      <path d="M-9,4 L-16,13 M-4,5 L-8,14 M7,4 L14,13 M11,2 L19,9" stroke="#6d4324" strokeWidth="2.4" strokeLinecap="round" />
      {/* Festive red collar */}
      <path d="M10,-4 L15,0" stroke="#e63946" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="14" cy="0" r="1.6" fill="#ffd166" />
      {/* Nose */}
      {isRudolph ? (
        <g>
          <circle cx="24.5" cy="-8" r="5.5" fill="#ff3b4a" opacity="0.45" />
          <circle cx="24.5" cy="-8" r="2.5" fill="#ff3b4a" />
        </g>
      ) : (
        <circle cx="24" cy="-8" r="1.6" fill="#2d1a0f" />
      )}
    </g>
  );
}

export const HolidayBannerArt: React.FC<HolidayBannerArtProps> = ({
  profileName,
  totalGames,
  claimedCount,
  onClaimAll,
  onOpenLibrary,
}) => {
  const allClaimed = totalGames > 0 && claimedCount >= totalGames;

  return (
    <section className="relative overflow-hidden border-b border-[#2b4d6d] bg-[#0c1f36] shadow-[0_14px_40px_rgba(0,0,0,0.55)]">
      {/* Panoramic Illustrated Christmas Scene */}
      <div className="relative w-full min-h-[340px] sm:min-h-[370px] lg:min-h-[395px] flex items-center justify-center">
        <svg
          viewBox="0 0 1280 390"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="winterSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#071426" />
              <stop offset="48%" stopColor="#0f2c4c" />
              <stop offset="82%" stopColor="#1b486e" />
              <stop offset="100%" stopColor="#265b82" />
            </linearGradient>
            <linearGradient id="aurora1" x1="0" y1="0" x2="1" y2="0.4">
              <stop offset="0%" stopColor="#3de0b4" stopOpacity="0" />
              <stop offset="35%" stopColor="#3de0b4" stopOpacity="0.22" />
              <stop offset="65%" stopColor="#66c0f4" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#a275ff" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff7d6" stopOpacity="0.95" />
              <stop offset="35%" stopColor="#ffe8a3" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#ffe8a3" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="snowHillBack" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#c7e4f8" />
              <stop offset="100%" stopColor="#89b7d8" />
            </linearGradient>
            <linearGradient id="snowHillFront" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#eef7ff" />
              <stop offset="100%" stopColor="#c4dff3" />
            </linearGradient>
          </defs>

          {/* Night Sky */}
          <rect width="1280" height="390" fill="url(#winterSky)" />

          {/* Northern Lights Aurora Ribbons */}
          <path
            d="M0,125 Q220,55 480,108 T980,82 T1280,115 L1280,175 Q960,135 640,165 T0,180 Z"
            fill="url(#aurora1)"
          />

          {/* Stars */}
          {STARS.map((s, idx) => (
            <circle key={idx} cx={s.x} cy={s.y} r={s.r} fill="#e8f6ff" opacity="0.82" />
          ))}

          {/* Glowing Winter Moon */}
          <circle cx="1148" cy="112" r="88" fill="url(#moonGlow)" />
          <circle cx="1148" cy="112" r="34" fill="#fff7d1" />
          <circle cx="1136" cy="104" r="5" fill="#eddca2" opacity="0.45" />
          <circle cx="1158" cy="122" r="7" fill="#eddca2" opacity="0.35" />

          {/* Flying Santa Sleigh + Reindeer Team soaring clearly across open right sky */}
          <g transform="translate(885, 118) scale(0.85)">
          <g className="sleigh-float">
            {/* Sparkle trail behind sleigh */}
            <path
              d="M-125,22 Q-65,24 -12,15"
              fill="none"
              stroke="#ffe699"
              strokeWidth="2.5"
              strokeDasharray="3 8"
              opacity="0.7"
            />
            {/* Reins connecting sleigh to reindeer */}
            <path
              d="M72,5 L268,-12"
              fill="none"
              stroke="#ffd166"
              strokeWidth="1.4"
              opacity="0.85"
            />
            {/* Sleigh & Santa */}
            <g transform="translate(0, 0)">
              {/* Gift sack overflowing in sleigh */}
              <ellipse cx="14" cy="-3" rx="18" ry="15" fill="#9c6644" />
              <rect x="2" y="-18" width="12" height="10" fill="#4ce0b3" rx="1.5" />
              <rect x="15" y="-21" width="11" height="11" fill="#ffd166" rx="1.5" />
              {/* Santa Claus in Sleigh */}
              <circle cx="42" cy="-16" r="7.5" fill="#ffd8be" />
              {/* Santa beard */}
              <path d="M36,-14 Q42,-4 50,-13 Z" fill="#ffffff" />
              {/* Santa hat */}
              <path d="M34,-20 Q42,-32 52,-20 Z" fill="#d92638" />
              <rect x="33" y="-21" width="19" height="4" rx="2" fill="#ffffff" />
              <circle cx="52" cy="-21" r="2.8" fill="#ffffff" />
              {/* Santa red coat & waving arm */}
              <path d="M32,-8 L52,-8 L55,8 L30,8 Z" fill="#d92638" />
              <path d="M47,-5 L59,-14" stroke="#d92638" strokeWidth="4.5" strokeLinecap="round" />
              <circle cx="60" cy="-15" r="2.8" fill="#ffffff" />
              {/* Sleigh body */}
              <path
                d="M-6,4 L66,4 C76,4 82,-6 74,-12 C69,-15 64,-7 58,-3 L52,2 L2,2 C-4,2 -10,-6 -12,-11 C-16,-6 -13,4 -6,4 Z"
                fill="#c81e2f"
              />
              <path
                d="M-2,6 L64,6 L60,16 L4,16 Z"
                fill="#b01727"
                stroke="#ffd166"
                strokeWidth="1.5"
              />
              {/* Gold runners */}
              <path
                d="M-12,22 L76,22 C84,22 88,15 84,11"
                fill="none"
                stroke="#ffd166"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <line x1="12" y1="16" x2="10" y2="22" stroke="#ffd166" strokeWidth="2.2" />
              <line x1="52" y1="16" x2="54" y2="22" stroke="#ffd166" strokeWidth="2.2" />
            </g>
            {/* 4 Reindeer Pulling the Sleigh */}
            <FlyingReindeer x={118} y={4} />
            <FlyingReindeer x={170} y={-2} />
            <FlyingReindeer x={222} y={-8} />
            <FlyingReindeer x={274} y={-14} isRudolph />
          </g>
          </g>

          {/* Distant Snowy Mountain Ridge */}
          <polygon
            points="0,335 120,210 250,295 390,195 540,310 720,220 890,305 1060,190 1200,275 1280,235 1280,390 0,390"
            fill="#143756"
            opacity="0.72"
          />

          {/* Background Pine Forest Silhouettes */}
          <PineTree x={42} y={262} scale={1.15} fill="#0e3139" snow="#b8dcf3" />
          <PineTree x={115} y={272} scale={0.95} fill="#123e42" snow="#c9e6f8" />
          <PineTree x={218} y={266} scale={1.05} fill="#0f363c" snow="#c1e1f6" />
          <PineTree x={312} y={280} scale={0.85} fill="#144447" snow="#cbe7f9" />
          <PineTree x={968} y={275} scale={0.92} fill="#113c40" snow="#c4e3f7" />
          <PineTree x={1055} y={260} scale={1.12} fill="#0d3138" snow="#b9dcf2" />
          <PineTree x={1232} y={258} scale={1.2} fill="#0e343b" snow="#c3e3f8" />

          {/* Back Snow Hills */}
          <path d="M0,335 Q240,285 520,330 T1060,315 T1280,328 L1280,390 L0,390 Z" fill="url(#snowHillBack)" />

          {/* Left Cozy Foreground: Decorated Christmas Tree + Pine + Friendly Reindeer + Presents */}
          <PineTree x={28} y={302} scale={1.08} fill="#0e4437" snow="#eef8ff" />
          <DecoratedChristmasTree x={132} y={274} scale={1.22} />
          <PineTree x={238} y={306} scale={0.92} fill="#114b3c" snow="#eef8ff" />

          {/* Standing Reindeer with Red Scarf on Left Snowbank */}
          <g transform="translate(274, 336)">
            <ellipse cx="0" cy="0" rx="17" ry="10" fill="#8b5a34" />
            <rect x="-12" y="7" width="4" height="17" rx="2" fill="#6b4223" />
            <rect x="-4" y="8" width="4" height="16" rx="2" fill="#6b4223" />
            <rect x="6" y="7" width="4" height="17" rx="2" fill="#6b4223" />
            <rect x="12" y="6" width="4" height="17" rx="2" fill="#6b4223" />
            {/* Neck & Head */}
            <path d="M10,-4 L18,-21 L25,-18 L18,2 Z" fill="#8b5a34" />
            <ellipse cx="24" cy="-21" rx="8.5" ry="5.5" fill="#9d683d" />
            <circle cx="26" cy="-22.5" r="1.4" fill="#171a21" />
            {/* Bright Rudolph nose */}
            <circle cx="32.5" cy="-20" r="3" fill="#ff3b4a" />
            {/* Antlers */}
            <path d="M19,-26 L16,-39 M17,-33 L12,-36 M22,-26 L26,-38 M24,-33 L29,-35" stroke="#d9ae82" strokeWidth="2.1" strokeLinecap="round" />
            {/* Red Scarf */}
            <rect x="11" y="-12" width="12" height="5" rx="2" fill="#d92638" />
            <path d="M12,-8 L7,4 L12,5 L16,-7 Z" fill="#d92638" />
          </g>

          {/* Right Cozy Foreground: Snowy Winter Lodge Cabin + Waving Santa + Christmas Tree */}
          <g transform="translate(1070, 266)">
            {/* Chimney & cozy smoke */}
            <rect x="64" y="-26" width="16" height="30" fill="#7f3b31" />
            <circle cx="72" cy="-36" r="7" fill="#ffffff" opacity="0.35" />
            <circle cx="80" cy="-49" r="9.5" fill="#ffffff" opacity="0.25" />
            <circle cx="91" cy="-62" r="11" fill="#ffffff" opacity="0.18" />
            {/* Cabin Walls */}
            <rect x="0" y="6" width="96" height="66" rx="2" fill="#5e3a24" />
            {/* Glowing Warm Windows */}
            <rect x="12" y="24" width="22" height="20" rx="2" fill="#ffd978" />
            <line x1="23" y1="24" x2="23" y2="44" stroke="#5e3a24" strokeWidth="2" />
            <line x1="12" y1="34" x2="34" y2="34" stroke="#5e3a24" strokeWidth="2" />
            <rect x="62" y="24" width="22" height="20" rx="2" fill="#ffd978" />
            <line x1="73" y1="24" x2="73" y2="44" stroke="#5e3a24" strokeWidth="2" />
            <line x1="62" y1="34" x2="84" y2="34" stroke="#5e3a24" strokeWidth="2" />
            {/* Door with Wreath */}
            <rect x="40" y="34" width="17" height="38" rx="2" fill="#3f2516" />
            <circle cx="48.5" cy="48" r="5" fill="none" stroke="#1e824c" strokeWidth="3" />
            <circle cx="48.5" cy="44" r="1.8" fill="#e63946" />
            {/* Snowy Pitched Roof */}
            <polygon points="-14,10 48,-30 110,10" fill="#8b2635" />
            <path d="M-16,11 L48,-33 L112,11 L100,15 L48,-20 L-4,15 Z" fill="#f0f8ff" />
          </g>

          {/* Foreground Decorated Christmas Tree on Right */}
          <DecoratedChristmasTree x={1208} y={278} scale={1.18} />
          <DecoratedChristmasTree x={972} y={292} scale={0.95} />

          {/* Second Jolly Santa Claus Waving by the Right Tree */}
          <g transform="translate(1030, 326)">
            {/* Boots */}
            <rect x="-10" y="24" width="8" height="7" rx="2" fill="#1b1e24" />
            <rect x="2" y="24" width="8" height="7" rx="2" fill="#1b1e24" />
            {/* Red Suit Body */}
            <ellipse cx="0" cy="11" rx="15" ry="16" fill="#d92638" />
            {/* Belt */}
            <rect x="-14" y="10" width="28" height="5" fill="#1b1e24" />
            <rect x="-4" y="9" width="8" height="7" rx="1" fill="none" stroke="#ffd166" strokeWidth="2" />
            {/* White coat trim */}
            <rect x="-13" y="21" width="26" height="4.5" rx="2" fill="#ffffff" />
            {/* Waving Arms */}
            <path d="M-12,4 L-23,-7" stroke="#d92638" strokeWidth="6" strokeLinecap="round" />
            <circle cx="-24" cy="-8" r="3.5" fill="#ffffff" />
            <path d="M12,5 L22,12" stroke="#d92638" strokeWidth="6" strokeLinecap="round" />
            <circle cx="23" cy="13" r="3.5" fill="#ffffff" />
            {/* Face & Beard */}
            <circle cx="0" cy="-9" r="9.5" fill="#ffd8be" />
            <path d="M-10,-6 Q0,11 10,-6 Z" fill="#ffffff" />
            <circle cx="-3.5" cy="-11" r="1.4" fill="#1b1e24" />
            <circle cx="3.5" cy="-11" r="1.4" fill="#1b1e24" />
            <circle cx="0" cy="-8" r="2" fill="#f08080" />
            {/* Santa Hat */}
            <path d="M-10,-14 Q0,-31 12,-14 Z" fill="#d92638" />
            <rect x="-11" y="-16" width="22" height="4.5" rx="2.2" fill="#ffffff" />
            <circle cx="13" cy="-16" r="3.2" fill="#ffffff" />
          </g>

          {/* Front Snow Drifts */}
          <path d="M0,360 Q200,334 450,362 T920,350 T1280,356 L1280,390 L0,390 Z" fill="url(#snowHillFront)" />

          {/* Wrapped Holiday Game Presents under Trees */}
          <WrappedPresent x={82} y={338} w={26} h={22} boxColor="#d92638" ribbonColor="#ffd166" />
          <WrappedPresent x={114} y={343} w={22} h={18} boxColor="#2a9df4" ribbonColor="#ffffff" />
          <WrappedPresent x={156} y={336} w={28} h={24} boxColor="#2bb673" ribbonColor="#ff4d5a" />
          <WrappedPresent x={934} y={342} w={24} h={20} boxColor="#ff9f43" ribbonColor="#d92638" />
          <WrappedPresent x={1156} y={340} w={28} h={22} boxColor="#d92638" ribbonColor="#ffd166" />
          <WrappedPresent x={1190} y={345} w={22} h={18} boxColor="#4ea8ff" ribbonColor="#ffd166" />

          {/* Candy Canes */}
          <g transform="translate(202, 344)">
            <path d="M0,18 L0,0 A6,6 0 0,1 12,0" fill="none" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M0,18 L0,0 A6,6 0 0,1 12,0" fill="none" stroke="#e63946" strokeWidth="4.5" strokeDasharray="4 4" strokeLinecap="round" />
          </g>
          <g transform="translate(1134, 345) scale(-1, 1)">
            <path d="M0,18 L0,0 A6,6 0 0,1 12,0" fill="none" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M0,18 L0,0 A6,6 0 0,1 12,0" fill="none" stroke="#e63946" strokeWidth="4.5" strokeDasharray="4 4" strokeLinecap="round" />
          </g>

          {/* Hanging Festive Christmas String Lights Across Top */}
          <path
            d="M0,12 Q145,58 274,20 Q400,60 520,20 Q644,60 768,20 Q892,60 1016,20 Q1140,58 1280,14"
            fill="none"
            stroke="#16222f"
            strokeWidth="3"
          />
          {STRING_BULBS.map((b, i) => (
            <g
              key={i}
              transform={`translate(${b.x}, ${b.y})`}
              className="holiday-bulb"
              style={
                {
                  color: b.color,
                  '--twinkle-delay': b.delay,
                  '--twinkle-duration': b.dur,
                } as React.CSSProperties
              }
            >
              <rect x="-2.5" y="-5" width="5" height="5" rx="1" fill="#2a3540" />
              <ellipse cx="0" cy="4.5" rx="4.6" ry="6.8" fill={b.color} />
              <circle cx="0" cy="4.5" r="11" fill={b.color} opacity="0.24" />
            </g>
          ))}
        </svg>

        {/* Centered Frosted Winter Sale Typography Card */}
        <div className="relative z-10 mx-4 my-10 max-w-2xl text-center bg-[#0c1a2b]/80 backdrop-blur-md border border-[#66c0f4]/30 rounded-sm px-6 py-6 sm:px-9 sm:py-7 shadow-[0_12px_36px_rgba(0,0,0,0.65)]">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#b82030] border border-[#ffd166]/60 text-[#fff5d6] text-[11px] font-bold tracking-[0.14em] uppercase mb-3 shadow">
            <Sparkles className="w-3.5 h-3.5 text-[#ffd166]" />
            <span>{siteConfig.saleBadge}</span>
            <span>·</span>
            <span>{siteConfig.saleDates}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white drop-shadow-[0_3px_14px_rgba(0,0,0,0.65)]">
            {siteConfig.saleTitle}
          </h1>

          <p className="mt-2 text-sm sm:text-base font-semibold text-[#ffd166]">
            {siteConfig.giftNoteHeading} {profileName} — Every Game Is 100% Off!
          </p>

          <p className="mt-2 text-xs sm:text-sm text-[#c7dff2] max-w-xl mx-auto leading-relaxed">
            {siteConfig.saleSubtitle}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {allClaimed ? (
              <button
                type="button"
                onClick={onOpenLibrary}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm text-sm font-bold steam-btn-play text-white cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                All {totalGames} Gifts Claimed — Go to Stocking
              </button>
            ) : (
              <button
                type="button"
                onClick={onClaimAll}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm text-sm font-bold steam-btn-store-green cursor-pointer shadow-lg"
              >
                <Gift className="w-4 h-4 text-[#beee11]" />
                Claim Entire Holiday Bundle ({totalGames - claimedCount} Free{' '}
                {totalGames - claimedCount === 1 ? 'Game' : 'Games'})
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
