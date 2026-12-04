import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

/**
 * Exports the D1 database to a timestamped SQL file inside ./backups.
 *
 * Usage:
 *   node scripts/backup-d1.ts [--remote]
 */

const remote = process.argv.includes("--remote");
const dir = join(process.cwd(), "backups");
mkdirSync(dir, { recursive: true });

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const output = join(dir, `camp_attendance-${remote ? "remote" : "local"}-${stamp}.sql`);

console.log(`Exporting ${remote ? "remote" : "local"} D1 database to ${output} ...`);

try {
  execFileSync(
    "npx",
    [
      "wrangler",
      "d1",
      "export",
      "camp_attendance",
      remote ? "--remote" : "--local",
      `--output=${output}`,
    ],
    { stdio: "inherit", shell: true },
  );
  console.log(`\n✓ Backup written to ${output}`);
} catch (error) {
  console.error("\n✗ Backup failed.", error);
  process.exit(1);
}
