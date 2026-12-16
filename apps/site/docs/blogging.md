# Blogging

From the repository root, run `npm run blog:new -- "Post title"`.
This creates a Markdown draft in `apps/site/drafts/`. Drafts are ignored by Git.
Edit the text below the front matter. Paragraphs are separated by blank lines.
Single asterisks highlight text in the site's accent color.

When ready, run `npm run blog:publish -- post-title`. This moves the draft into
`apps/site/src/posts/` and records the current UTC timestamp. Review the file,
then commit and push it to `main`. The existing Site workflow builds and deploys
the site automatically. Run `npm run blog:check` to validate published files.

Post filenames are stable IDs. Readers see relative times in their own locale,
with the full local date and time available on the timestamp.
