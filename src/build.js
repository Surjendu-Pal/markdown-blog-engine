const fs = require("fs");
const path = require("path");
const { marked } = require("marked");

const root = path.join(__dirname, "..");
const postsDir = path.join(root, "posts");
const distDir = path.join(root, "dist");

function parsePost(markdown) {
  const match = markdown.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) return { meta: { title: "Untitled", date: "" }, body: markdown };

  const meta = Object.fromEntries(
    match[1].split("\n").map((line) => {
      const [key, ...value] = line.split(":");
      return [key.trim(), value.join(":").trim()];
    }),
  );

  return { meta, body: match[2] };
}

fs.mkdirSync(distDir, { recursive: true });

const posts = fs
  .readdirSync(postsDir)
  .filter((file) => file.endsWith(".md"))
  .map((file) => {
    const slug = file.replace(/\.md$/, "");
    const source = fs.readFileSync(path.join(postsDir, file), "utf8");
    const { meta, body } = parsePost(source);
    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${meta.title}</title>
  <link rel="stylesheet" href="../public/styles.css" />
</head>
<body>
  <main class="post">
    <a href="../index.html">Back to all posts</a>
    <h1>${meta.title}</h1>
    <p class="date">${meta.date || ""}</p>
    ${marked(body)}
  </main>
</body>
</html>`;
    fs.writeFileSync(path.join(distDir, `${slug}.html`), html);
    return { slug, ...meta };
  });

const index = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Markdown Blog Engine</title>
  <link rel="stylesheet" href="public/styles.css" />
</head>
<body>
  <main class="post">
    <p class="eyebrow">Markdown Blog Engine</p>
    <h1>Posts</h1>
    <ul>
      ${posts.map((post) => `<li><a href="dist/${post.slug}.html">${post.title}</a></li>`).join("\n")}
    </ul>
  </main>
</body>
</html>`;

fs.writeFileSync(path.join(root, "index.html"), index);
console.log(`Built ${posts.length} post(s).`);
