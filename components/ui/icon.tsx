const paths = {
  overview: "M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z",
  upload: "M12 16V4m0 0L7 9m5-5 5 5M4 16v4h16v-4",
  reports: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7",
  data: "M4 5h16v14H4zM4 10h16M4 15h16M10 5v14",
  settings: "M4 7h9m4 0h3M4 17h3m4 0h9M15 4.5v5M9 14.5v5",
  profile: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 20c1-3.5 4-5 8-5s7 1.5 8 5",
  users: "M9 5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7M2.5 19c.8-3 3.2-4.5 6.5-4.5s5.7 1.5 6.5 4.5M16 5.3a3.5 3.5 0 0 1 0 6.4M18 14.8c1.8.7 3 2.1 3.5 4.2",
  logout: "M12 3v9M7 6a8 8 0 1 0 10 0",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "M6 6l12 12M18 6 6 18",
  alert: "M12 4 2.5 20h19zM12 10v4m0 3v.01",
  check: "M5 12.5l4.5 4.5L19 7.5",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2",
  stop: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M8 12h8",
  download: "M12 4v12m0 0 5-5m-5 5-5-5M4 20h16",
  play: "M7 4.5v15l12-7.5z",
  print: "M7 9V3h10v6M7 17H4V9h16v8h-3M7 14h10v7H7z",
} as const;
export type IconName = keyof typeof paths;

export function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor"
      strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={paths[name]} />
    </svg>
  );
}
