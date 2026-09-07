#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import { access, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import prettier from "prettier";

const mode = process.argv.includes("--check") ? "check" : "write";
const root = process.cwd();
const supportedExtensions = new Set([
  ".css",
  ".js",
  ".json",
  ".jsx",
  ".md",
  ".mjs",
  ".ts",
  ".tsx",
]);
const ignoredPaths = [
  ".next/",
  "build/",
  "coverage/",
  "node_modules/",
  "out/",
  "reference/",
];
const ignoredFiles = new Set(["package-lock.json", "tsconfig.tsbuildinfo"]);

function listFiles() {
  const output = execFileSync(
    "git",
    ["ls-files", "--cached", "--others", "--exclude-standard"],
    { cwd: root, encoding: "utf8" },
  );

  return output
    .split("\n")
    .filter(Boolean)
    .filter((file) => supportedExtensions.has(path.extname(file)))
    .filter((file) => !ignoredFiles.has(file))
    .filter((file) => !ignoredPaths.some((ignoredPath) => file.startsWith(ignoredPath)))
    .filter((file) => !file.startsWith(".env"));
}

const files = listFiles();
const unformatted = [];

for (const file of files) {
  const absolutePath = path.join(root, file);

  try {
    await access(absolutePath);
  } catch {
    continue;
  }

  const original = await readFile(absolutePath, "utf8");
  const options = await prettier.resolveConfig(absolutePath);
  const formatted = await prettier.format(original, {
    ...options,
    filepath: absolutePath,
  });

  if (formatted !== original) {
    unformatted.push(file);
    if (mode === "write") {
      await writeFile(absolutePath, formatted);
      console.log(`${file}`);
    }
  }
}

if (mode === "check") {
  if (unformatted.length > 0) {
    console.error("Code style issues found in:");
    for (const file of unformatted) {
      console.error(`  ${file}`);
    }
    process.exit(1);
  }

  console.log(`All matched files use Prettier style (${files.length} files checked).`);
}
