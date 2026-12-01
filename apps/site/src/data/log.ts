export interface LogEntry {
  id: string;
  date: string;
  title: string;
  body: string;
}

export const logEntries: LogEntry[] = [
  {
    id: "cache-first-bot",
    date: "2026",
    title: "Designing around an API quota",
    body: "The CS2 Discord bot uses a *cache-first* design: sync writes the rate-limited upstream data into SQLite, and slash commands read locally instead of burning API calls.",
  },
  {
    id: "client-sites",
    date: "2026",
    title: "Client sites stay maintained",
    body: "Petal Gear is live and still maintained after launch. Concrete Bison is preserved as a public static archive while its domain is offline; I would rather label that honestly than present a dead link as *live*.",
  },
  {
    id: "open-tools",
    date: "In progress",
    title: "Preparing GNote and GKraken for public release",
    body: "*GNote* is a local-first engineering notebook with CLI, API, web, and Electron surfaces. *GKraken* explores Git history in 3D. Both are real projects being cleaned for public inspection.",
  },
  {
    id: "site-as-place",
    date: "2026",
    title: "Portfolio as a little map",
    body: "This site is a React/TypeScript interactive floor. The walk loop paints movement imperatively while React owns station state — a small example of choosing the right tool for each layer.",
  },
  {
    id: "tiles-ship",
    date: "2025",
    title: "Shipping Tiles Ascend to the web",
    body: "Godot 4.3, GDScript, exported for the browser, posted on itch.io. I wanted a *full run* you could finish in one sitting, something I could actually ship.",
  },
];
