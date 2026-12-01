export interface ProjectLink {
  label: string;
  href: string;
}

export interface FeaturedProject {
  id: string;
  title: string;
  pitch: string;
  status: string;
  stack: string[];
  proof: string;
  links: ProjectLink[];
}

/** Employer-facing projects, ordered the way the GitHub profile should be read. */
export const featuredProjects: FeaturedProject[] = [
  {
    id: "hltv-discord-bot",
    title: "hltv-discord-bot",
    pitch:
      "Discord bot that announces Counter-Strike matches without exhausting a strict third-party API quota.",
    status: "public repo",
    stack: ["TypeScript", "Node.js", "discord.js", "SQLite"],
    proof:
      "Cache-first design: slash commands read local SQLite state instead of burning rate-limited upstream API calls.",
    links: [
      {
        label: "GitHub repo",
        href: "https://github.com/giovanny-garcia/hltv-discord-bot",
      },
    ],
  },
  {
    id: "petalgear",
    title: "petalgear.com",
    pitch:
      "Responsive client website built, deployed, and maintained after launch.",
    status: "live client work",
    stack: ["React", "TypeScript", "Tailwind CSS", "AWS S3", "CloudFront"],
    proof:
      "Includes prerendered static pages plus a repeatable build, deploy, and cache-invalidation workflow.",
    links: [{ label: "Live site", href: "https://petalgear.com" }],
  },
  {
    id: "concretebison",
    title: "concretebison.com",
    pitch: "Static business website built for a concrete services client.",
    status: "client work · public archive",
    stack: ["Static site", "HTML/CSS", "Client delivery"],
    proof:
      "The public repository preserves the deployed static output. The custom domain currently does not resolve, so the repo is the honest reference.",
    links: [
      {
        label: "GitHub repo",
        href: "https://github.com/giovanny-garcia/concretebison.com",
      },
    ],
  },
  {
    id: "portfolio",
    title: "giovannygarcia.com",
    pitch:
      "This interactive portfolio — a walkable React world instead of a template page.",
    status: "live · public source",
    stack: ["React 19", "TypeScript", "Tailwind CSS 4", "Vite"],
    proof:
      "Custom movement loop paints per-frame styles imperatively while React owns station state, keeping the interaction smooth.",
    links: [
      { label: "Live site", href: "https://giovannygarcia.com" },
      {
        label: "GitHub repo",
        href: "https://github.com/giovanny-garcia/giovannygarcia.com",
      },
    ],
  },
];
