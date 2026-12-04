import { pbkdf2Sync, randomBytes } from "node:crypto";
import { execFileSync } from "node:child_process";
import { unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Creates (or updates) an admin account via wrangler d1 execute.
 * The first admin inserted into an empty database receives the primary
 * "owner" role; later admins get the regular "admin" role.
 *
 * Usage:
 *   node scripts/create-admin.ts <username> <password> ["Display Name"] [--remote]
 *
 * The password is hashed with PBKDF2-SHA256 (100k iterations, the maximum
 * supported by Cloudflare Workers' Web Crypto) exactly like the worker does at
 * runtime, so no plain-text password is ever written to D1.
 */

const ITERATIONS = 100_000;
const KEY_LENGTH = 32;

const args = process.argv.slice(2);
const remote = args.includes("--remote");
const positional = args.filter((arg) => !arg.startsWith("--"));

const username = positional[0];
const password = positional[1];
const displayName = positional[2] ?? "مدیر کمپ";

if (!username || !password) {
  console.error(
    "Usage: node scripts/create-admin.ts <username> <password> [displayName] [--remote]",
  );
  process.exit(1);
}

if (password.length < 8) {
  console.error("Password must be at least 8 characters.");
  process.exit(1);
}

function hashPassword(value: string): string {
  const salt = randomBytes(16);
  const hash = pbkdf2Sync(value, salt, ITERATIONS, KEY_LENGTH, "sha256");
  return `pbkdf2$${ITERATIONS}$${salt.toString("base64")}$${hash.toString("base64")}`;
}

function sqlString(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

const id = crypto.randomUUID();
const now = new Date().toISOString();
const passwordHash = hashPassword(password);

const sql = `INSERT INTO admins (id, username, display_name, password_hash, role, is_active, created_at)
VALUES (${sqlString(id)}, ${sqlString(username.toLowerCase())}, ${sqlString(displayName)}, ${sqlString(passwordHash)},
  CASE WHEN EXISTS (SELECT 1 FROM admins WHERE role = 'owner') THEN 'admin' ELSE 'owner' END, 1, ${sqlString(now)})
ON CONFLICT(username) DO UPDATE SET
  password_hash = excluded.password_hash,
  display_name = excluded.display_name,
  is_active = 1;`;

const sqlFile = join(process.cwd(), ".wrangler", `create-admin-${Date.now()}.sql`);
writeFileSync(sqlFile, sql, "utf8");

const command = [
  "wrangler",
  "d1",
  "execute",
  "camp_attendance",
  remote ? "--remote" : "--local",
  `--file=${sqlFile}`,
];

console.log(`Creating admin "${username}" (${remote ? "remote" : "local"})...`);

try {
  execFileSync("npx", command, { stdio: "inherit", shell: true });
  console.log(`\n✓ Admin "${username}" is ready.`);
  console.log("  Wait a few seconds if the login page still shows an old build.");
} catch (error) {
  console.error("\n✗ Failed to create admin.", error);
  process.exitCode = 1;
} finally {
  try {
    unlinkSync(sqlFile);
  } catch {
    // ignore cleanup errors
  }
}
