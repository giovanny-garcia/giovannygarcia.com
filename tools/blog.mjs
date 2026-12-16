import { mkdir, readFile, readdir, writeFile, unlink } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const drafts = path.join(root, "apps/site/drafts");
const posts = path.join(root, "apps/site/src/posts");
const [command, ...args] = process.argv.slice(2);

function parse(source, name) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(source);
  if (!match) throw new Error(`Missing front matter: ${name}`);
  const fields = Object.fromEntries(match[1].split(/\r?\n/).map((line) => {
    const field = /^(\w+):\s*(.+)$/.exec(line);
    if (!field) throw new Error(`Invalid front matter: ${name}`);
    return [field[1], JSON.parse(field[2])];
  }));
  if (typeof fields.title !== "string" || !fields.title.trim() ||
      typeof fields.date !== "string" || !Number.isFinite(Date.parse(fields.date))) {
    throw new Error(`Invalid title or date: ${name}`);
  }
  return { fields, body: match[2] };
}

function format(fields, body) {
  return `---\ntitle: ${JSON.stringify(fields.title)}\ndate: ${JSON.stringify(fields.date)}\ndraft: ${fields.draft}\n---\n${body.trim()}\n`;
}

if (command === "new") {
  const title = args.join(" ").trim();
  if (!title) throw new Error('Usage: npm run blog:new -- "Post title"');
  const slug = title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (!slug) throw new Error("Title must contain a letter or number.");
  await mkdir(drafts, { recursive: true });
  const file = path.join(drafts, `${slug}.md`);
  await writeFile(file, format({ title, date: new Date().toISOString(), draft: true }, "Write your post here."), { flag: "wx" });
  console.log(file);
} else if (command === "publish") {
  const slug = args[0];
  if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error("Provide the draft slug.");
  const file = path.join(drafts, `${slug}.md`);
  const { fields, body } = parse(await readFile(file, "utf8"), file);
  if (!body.trim() || body.trim() === "Write your post here.") throw new Error("Write the post before publishing.");
  const date = new Date().toISOString();
  const destination = path.join(posts, `${date.slice(0, 10)}-${slug}.md`);
  await mkdir(posts, { recursive: true });
  await writeFile(destination, format({ ...fields, date, draft: false }, body), { flag: "wx" });
  await unlink(file);
  console.log(destination);
} else if (command === "check") {
  for (const name of await readdir(posts)) {
    if (!name.endsWith(".md")) continue;
    const { fields, body } = parse(await readFile(path.join(posts, name), "utf8"), name);
    if (!body.trim() || fields.draft !== false) throw new Error(`Invalid published post: ${name}`);
  }
} else {
  throw new Error("Expected new, publish, or check.");
}
