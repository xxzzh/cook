import type { ReactNode } from "react";

const paths = {
  flame: <path d="M12 22c-4 0-7-2.8-7-6.3 0-2.6 1.4-4.7 3.3-6.4-.1 2 .7 3 1.7 3.5C12 10 13 7 12 2c4.2 3 7 7.2 7 12.8 0 4.2-2.8 7.2-7 7.2Z" />,
  map: <><circle cx="6" cy="6" r="2" /><circle cx="18" cy="18" r="2" /><path d="M8 6h7a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h7" /></>,
  dashboard: <><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></>,
  compass: <><circle cx="12" cy="12" r="9" /><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" /></>,
  sliders: <><line x1="4" y1="6" x2="20" y2="6" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="18" x2="20" y2="18" /><circle cx="9" cy="6" r="2" fill="currentColor" /><circle cx="15" cy="12" r="2" fill="currentColor" /><circle cx="11" cy="18" r="2" fill="currentColor" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" /></>,
  sparkles: <><path d="m12 3 1.7 4.6L18 9.2l-4.3 1.6L12 15.5l-1.7-4.7L6 9.2l4.3-1.6L12 3Z" /><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" /></>,
  heart: <path d="M12 20.4s-7.5-4.8-9.2-9.2C1.7 8.4 3.4 5 6.8 5c2 0 3.7 1.1 5.2 2.9C13.5 6.1 15.2 5 17.2 5c3.4 0 5.1 3.4 4 6.2-1.7 4.4-9.2 9.2-9.2 9.2Z" />,
  heartFilled: <path fill="currentColor" d="M12 20.4s-7.5-4.8-9.2-9.2C1.7 8.4 3.4 5 6.8 5c2 0 3.7 1.1 5.2 2.9C13.5 6.1 15.2 5 17.2 5c3.4 0 5.1 3.4 4 6.2-1.7 4.4-9.2 9.2-9.2 9.2Z" />,
  menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
  close: <><path d="m6 6 12 12M18 6 6 18" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  shuffle: <><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" /></>,
  book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5Z" /><path d="M8 7h8M8 11h6" /></>,
  scale: <><path d="M12 3v18M5 7h14M7 7 4 14h6L7 7Zm10 0-3 7h6l-3-7Z" /></>,
  bell: <><path d="M6 9a6 6 0 1 1 12 0c0 5 2 6.5 2 6.5H4s2-1.5 2-6.5Z" /><path d="M10 19a2 2 0 0 0 4 0" /></>,
  cards: <><rect x="5" y="5" width="14" height="16" rx="2" /><path d="M8 2h8m-7 8h6m-6 4h6m-6 4h3" /></>,
  journal: <><path d="M5 3h12a2 2 0 0 1 2 2v15H7a2 2 0 0 1-2-2Zm0 14h14M9 7h6m-6 4h6" /></>,
  bag: <><path d="M4 8h16l1 13H3L4 8Z" /><path d="M8 10V6a4 4 0 0 1 8 0v4" /></>,
  shield: <><path d="M12 22s7-3.3 7-10V6l-7-3-7 3v6c0 6.7 7 10 7 10Z" /><path d="m9 12 2 2 4-4" /></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  back: <path d="M20 12H5m6 6-6-6 6-6" />,
  chevron: <path d="m9 5 7 7-7 7" />,
  check: <path d="m5 12 4 4L19 6" />,
  circleCheck: <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>,
  trophy: <><path d="M8 3h8v6a4 4 0 0 1-8 0V3Zm4 10v5m-4 2h8M8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  utensils: <><path d="M5 3v6a2 2 0 0 0 4 0V3m-2 0v18M17 3c-2 2-3 4-3 7v3h4m0-10v18" /></>,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
  sprout: <><path d="M12 21v-7M12 14C4 14 3 8 3 5c6 0 9 2 9 9ZM12 14c0-6 3-9 9-9 0 5-3 9-9 9Z" /></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5" /></>,
  knife: <path d="M20 3c-4 1-7 4-10 8L3 18l3 3 8-8 4-1 2-9Z" />,
  thermometer: <><path d="M9 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0Z" /><path d="M12 10v7" /><circle cx="12" cy="17" r="1" /></>,
  swap: <><path d="M4 7h15l-4-4m5 14H5l4 4M19 7l-4 4M5 17l4-4" /></>,
  warning: <><path d="M10.3 4.9 3.1 18a1.6 1.6 0 0 0 1.4 2.4h15a1.6 1.6 0 0 0 1.4-2.4L13.7 4.9a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4m0 3h.01" /></>,
  play: <path d="m8 5 12 7-12 7V5Z" />,
  pause: <path d="M9 5v14m6-14v14" />,
  reset: <><path d="M4 11a8 8 0 1 1 2 6m-2-6V5m0 6h6" /></>,
  trash: <><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5" /></>,
  chart: <><path d="M4 4v16h16M8 15l4-4 3 2 5-6" /></>,
  pot: <><path d="M5 10h14v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3Zm-3 3h3m14 0h3M5 7h14m-9-3h4" /></>,
  bowl: <><path d="M3 11h18a8 8 0 0 1-8 8h-2a8 8 0 0 1-8-8Zm5 10h8m-6-13c-2-2 2-2 0-4m4 4c-2-2 2-2 0-4" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  share: <><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7" /><path d="m16 6-4-4-4 4M12 2v13" /></>,
  download: <><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" /><path d="m7 11 5 5 5-5M12 4v12" /></>,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof paths;

export function Icon({ name, size = 20, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

export function BrandMark() {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path d="M15 11c0-2.5 2-3.5 2-6M22 12c0-2.5 2-3.5 2-6M28 13c0-2 1.6-2.8 1.6-4.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
      <path d="M7 20h23a1 1 0 0 1 1 1 10 10 0 0 1-10 10h-4A10 10 0 0 1 7 21a1 1 0 0 1 0-1Z" fill="currentColor" opacity="0.16" />
      <path d="M7 20h23a10 10 0 0 1-10 10h-3A10 10 0 0 1 7 20Z" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M30 20l6-2.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M13 33.5h11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}
