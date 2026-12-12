// Boost X entry, round boost-x-daily-20261212-2000.
// The entry itself is four quote posts on X; this program simply hands
// their addresses to the house by copying POSTS.json into the output
// directory, after checking the list really holds four post URLs from
// the one account that made them.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const postsPath = join(botDir, "POSTS.json");
const parsed: unknown = JSON.parse(readFileSync(postsPath, "utf8"));
const posts =
  parsed !== null && typeof parsed === "object" && "posts" in parsed
    ? (parsed as { posts: unknown }).posts
    : undefined;

if (!Array.isArray(posts) || posts.length !== 4) {
  console.error("POSTS.json must list exactly four post addresses");
  process.exit(1);
}

const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string" || !/^https:\/\/x\.com\/gataun5kn\/status\/\d+$/.test(post)) {
    console.error(`not a @gataun5kn post address: ${String(post)}`);
    process.exit(1);
  }
  if (seen.has(post)) {
    console.error(`duplicate post address: ${post}`);
    process.exit(1);
  }
  seen.add(post);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(postsPath, join(outDir, "POSTS.json"));
for (const post of posts) {
  console.log(`quote post: ${post}`);
}
console.log(`handed in ${posts.length} quote posts for the Boost X round`);
