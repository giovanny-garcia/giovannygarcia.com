export interface BlogPost {
  id: string;
  date: string;
  title: string;
  body: string;
}

// The filename is the stable post ID. Front matter values are JSON strings,
// which are also valid YAML scalars.
const files = import.meta.glob("../posts/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

function parsePost(path: string, source: string): BlogPost | null {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(source);
  if (!match) throw new Error(`Missing front matter in ${path}`);
  const fields: Record<string, unknown> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const field = /^(\w+):\s*(.+)$/.exec(line);
    if (!field) throw new Error(`Invalid front matter in ${path}`);
    fields[field[1]] = JSON.parse(field[2]);
  }
  if (fields.draft === true) return null;
  if (typeof fields.title !== "string" || typeof fields.date !== "string" ||
      !Number.isFinite(Date.parse(fields.date)) || !match[2].trim()) {
    throw new Error(`Invalid post in ${path}`);
  }
  return {
    id: path.split("/").pop()!.replace(/\.md$/, ""),
    title: fields.title,
    date: fields.date,
    body: match[2].trim(),
  };
}

const published = Object.entries(files)
  .map(([path, source]) => parsePost(path, source))
  .filter((post): post is BlogPost => post !== null)
  .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

export const blogPosts: BlogPost[] = [
  ...published,
  {
    id: "opening",
    date: "2026",
    title: "Why there's a blog stop",
    body: "Dev log is for shipping and tech choices. The blog is for *everything else*: school, games, music, whatever I felt like writing down that week.",
  },
  {
    id: "same-floor",
    date: "2026",
    title: "Posts live here too",
    body: "Posts stay on this site. Read one, walk away, keep exploring. Guitar has its own stop if you have not been there yet.",
  },
];
