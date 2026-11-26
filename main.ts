// Validates the X post link in POST.json and copies it into the output folder.
// Only the Node standard library is used. No network access, no secrets.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function fail(message: string): never {
  console.error(`Error: ${message}`);
  process.exit(1);
}

function main(): void {
  const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const sourcePath = join(botDir, "POST.json");

  let raw: string;
  try {
    raw = readFileSync(sourcePath, "utf8");
  } catch {
    fail(`could not read ${sourcePath}`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw!);
  } catch {
    fail(`${sourcePath} is not valid JSON`);
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    fail(`${sourcePath} must contain a JSON object`);
  }

  const url = (parsed as Record<string, unknown>).url;
  if (typeof url !== "string") {
    fail(`${sourcePath} must contain a string "url" field`);
  }

  const allowed = url.startsWith("https://x.com/") || url.startsWith("https://twitter.com/");
  if (!allowed) {
    fail(`"url" must start with https://x.com/ or https://twitter.com/`);
  }

  try {
    mkdirSync(outputDir, { recursive: true });
    writeFileSync(join(outputDir, "POST.json"), JSON.stringify(parsed, null, 2) + "\n", "utf8");
  } catch {
    fail(`could not write POST.json into ${outputDir}`);
  }

  console.log(`Confirmed X post link: ${url}`);
}

main();
