// Copies this entry's POSTS.json from the bot directory into the submission
// output directory. It validates the file first so a missing or malformed
// manifest fails loudly here instead of producing a bad submission, while the
// original bytes are still passed through untouched on success.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '.';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const inputPath = join(botDir, 'POSTS.json');
const outputPath = join(outputDir, 'POSTS.json');

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

let raw: Buffer;
try {
  raw = readFileSync(inputPath);
} catch (error) {
  fail(`cannot read ${inputPath}: ${(error as Error).message}`);
}

let data: unknown;
try {
  data = JSON.parse(raw.toString('utf8'));
} catch (error) {
  fail(`invalid JSON in ${inputPath}: ${(error as Error).message}`);
}

const posts = (data as { posts?: unknown } | null)?.posts;
if (!Array.isArray(posts)) {
  fail(`invalid ${inputPath}: expected a "posts" array`);
}
if (posts.length < 1 || posts.length > 4) {
  fail(`invalid ${inputPath}: "posts" must contain 1 to 4 entries (found ${posts.length})`);
}
if (posts.some((post) => typeof post !== 'string' || post.trim() === '')) {
  fail(`invalid ${inputPath}: every "posts" entry must be a non-empty string`);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(outputPath, raw);
