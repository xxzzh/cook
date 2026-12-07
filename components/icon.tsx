import type { ReactNode } from "react";

const paths = {
  flame: <path d="M12 22c-4 0-7-2.8-7-6.3 0-2.6 1.4-4.7 3.3-6.4-.1 2 .7 3 1.7 3.5C12 10 13 7 12 2c4.2 3 7 7.2 7 12.8 0 4.2-2.8 7.2-7 7.2Z" />,
  map: <><circle cx="6" cy="6" r="2" /><circle cx="18" cy="18" r="2" /><path d="M8 6h7a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h7" /></>,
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
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof paths;

export function Icon({ name, size = 20, className }: { name: IconName; size?: number; className?: string }) {
  return <svg aria-hidden="true" className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}
