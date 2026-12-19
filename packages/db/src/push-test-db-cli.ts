import { spawnSync } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { loadTestEnv } from "@bibi/config/load-test-env";
import { PrismaPg } from "@prisma/adapter-pg";

// The pre-push hook's own test database, so two pushes at once never share one (`.githooks/pre-push`).
//   node src/push-test-db-cli.ts create --run <pid>  migrates `<test db>_template`, clones it into
//                                                    `<test db>_push_<pid>` and prints that URL
//   node src/push-test-db-cli.ts drop --run <pid>    drops the clone
// Cloning a migrated template takes a second; migrating a fresh database every push would not.
// `create` also drops clones whose hook process is gone (a push killed before its trap ran).

const CLONE_RETRIES = 30;

type Names = { template: string; clone: string; prefix: string };
type Sql = { run: (sql: string) => Promise<void>; names: (sql: string) => Promise<string[]> };
type Admin = { db: Sql; close: () => Promise<void>; testUrl: URL };

function namesFor({ testUrl, run }: { testUrl: URL; run: string }): Names {
  const base = decodeURIComponent(testUrl.pathname.replace(/^\//, ""));
  return { template: `${base}_template`, clone: `${base}_push_${run}`, prefix: `${base}_push_` };
}

function urlFor({ testUrl, name }: { testUrl: URL; name: string }): string {
  const url = new URL(testUrl);
  url.pathname = `/${encodeURIComponent(name)}`;
  return url.toString();
}

// The driver adapter alone, not the Prisma client: plain Node cannot load the generated client's
// extensionless imports.
async function openAdmin(): Promise<Admin> {
  loadTestEnv();
  // Plain Node runs this file, and `getEnv()` (extensionless imports) does not load there; `loadTestEnv()` has
  // just put the test database in DATABASE_URL, the same value `migrate-test-cli.ts` hands Prisma.
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl)
    throw new Error("push-test-db: DATABASE_URL is not set; does this checkout have a .env?");
  const testUrl = new URL(databaseUrl);
  const factory = new PrismaPg({ connectionString: urlFor({ testUrl, name: "postgres" }), max: 1 });
  const adapter = await factory.connect();
  const db: Sql = {
    run: async (sql) => {
      await adapter.executeRaw({ sql, args: [], argTypes: [] });
    },
    names: async (sql) => {
      const result = await adapter.queryRaw({ sql, args: [], argTypes: [] });
      return result.rows.map((row) => String(row[0]));
    },
  };
  return { db, close: () => adapter.dispose(), testUrl };
}

function quote({ name }: { name: string }): string {
  return `"${name.replaceAll('"', '""')}"`;
}

function isAlive({ pid }: { pid: number }): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "EPERM";
  }
}

async function dropStale({ db, prefix }: { db: Sql; prefix: string }): Promise<void> {
  const literal = `'${prefix.replaceAll("'", "''")}'`;
  const rows = await db.names(
    `SELECT datname FROM pg_database WHERE starts_with(datname, ${literal})`,
  );
  for (const datname of rows) {
    const pid = Number(datname.slice(prefix.length));
    if (Number.isInteger(pid) && pid > 0 && isAlive({ pid })) continue;
    await db.run(`DROP DATABASE IF EXISTS ${quote({ name: datname })} WITH (FORCE)`);
  }
}

function migrate({ url }: { url: string }): void {
  // Prisma's advisory lock serialises two pushes migrating the template at once.
  const result = spawnSync("prisma", ["migrate", "deploy"], {
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, DATABASE_URL: url },
  });
  if (result.status !== 0) {
    process.stderr.write(`${result.stdout}${result.stderr}`);
    throw new Error("push-test-db.migrate_failed");
  }
}

async function cloneTemplate({ db, names }: { db: Sql; names: Names }): Promise<void> {
  const sql = `CREATE DATABASE ${quote({ name: names.clone })} TEMPLATE ${quote({ name: names.template })}`;
  for (let attempt = 1; ; attempt++) {
    try {
      await db.run(sql);
      return;
    } catch (error) {
      // Another push is migrating the template; a template cannot be copied while in use.
      if (attempt >= CLONE_RETRIES) throw error;
      await sleep(1000);
    }
  }
}

async function create({ admin, run }: { admin: Admin; run: string }): Promise<void> {
  const names = namesFor({ testUrl: admin.testUrl, run });
  await dropStale({ db: admin.db, prefix: names.prefix });
  await admin.db.run(`DROP DATABASE IF EXISTS ${quote({ name: names.clone })} WITH (FORCE)`);
  migrate({ url: urlFor({ testUrl: admin.testUrl, name: names.template }) });
  await cloneTemplate({ db: admin.db, names });
  process.stdout.write(`${urlFor({ testUrl: admin.testUrl, name: names.clone })}\n`);
}

async function drop({ admin, run }: { admin: Admin; run: string }): Promise<void> {
  const { clone } = namesFor({ testUrl: admin.testUrl, run });
  await admin.db.run(`DROP DATABASE IF EXISTS ${quote({ name: clone })} WITH (FORCE)`);
}

async function main(): Promise<void> {
  const [command, flag, run] = process.argv.slice(2);
  if (
    !(command === "create" || command === "drop") ||
    flag !== "--run" ||
    !/^\d+$/.test(run ?? "")
  ) {
    process.stderr.write("Usage: push-test-db-cli.ts create|drop --run <pid>\n");
    process.exitCode = 2;
    return;
  }
  const admin = await openAdmin();
  try {
    await (command === "create" ? create : drop)({ admin, run: run as string });
  } finally {
    await admin.close();
  }
}

await main();
