import { describe, expect, test } from "bun:test";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const SRC = path.join(process.cwd(), "src");
// Names that hold recorded audio or speech text. A log line must not use them.
const FORBIDDEN_IN_LOGS =
  /\b(audioBlob|blob|base64|bytes|arrayBuffer|formData|transcript|Buffer)\b/;

function sourceFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) files.push(...sourceFiles(full));
    else if (/\.(ts|tsx)$/.test(entry)) files.push(full);
  }
  return files;
}

describe("server logs", () => {
  test("no console call logs audio bytes or transcripts", () => {
    const leaks: string[] = [];
    for (const file of sourceFiles(SRC)) {
      const lines = readFileSync(file, "utf8").split(/\r?\n/);
      lines.forEach((line, index) => {
        if (!/console\.(log|info|warn|error|debug)\s*\(/.test(line)) return;
        const chunk = lines.slice(index, index + 5).join("\n");
        if (FORBIDDEN_IN_LOGS.test(chunk)) {
          leaks.push(`${path.relative(SRC, file)}:${index + 1}`);
        }
      });
    }
    expect(leaks).toEqual([]);
  });

  test("Sentry error reports drop request bodies", () => {
    const config = readFileSync(
      path.join(SRC, "sentry.server.config.ts"),
      "utf8",
    );
    expect(config).toContain("delete event.request.data");
  });
});
