// Passage de SQLite (local) à PostgreSQL (Neon) en une commande : npm run neon:migrer
// 1. exporte les données actuelles ; 2. passe le schéma en PostgreSQL ; 3. met à jour .env ;
// 4. crée les tables sur Neon ; 5. importe les données.
// Prérequis : NEON_DATABASE_URL et NEON_DIRECT_URL dans .env, et « npm run dev » arrêté.
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const ENV_FILE = path.join(ROOT, ".env");
const SCHEMA = path.join(ROOT, "prisma", "schema.prisma");
const dryRun = process.argv.includes("--dry-run");

function readEnv() {
  const env = {};
  for (const line of fs.readFileSync(ENV_FILE, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*"?([^"]*)"?\s*(#.*)?$/);
    if (m) env[m[1]] = m[2].trim();
  }
  return env;
}

function run(cmd, env) {
  execSync(cmd, { cwd: ROOT, stdio: "inherit", env: { ...process.env, ...env } });
}

function withPoolerParams(url) {
  const u = new URL(url);
  if (!u.searchParams.has("sslmode")) u.searchParams.set("sslmode", "require");
  if (!u.searchParams.has("pgbouncer")) u.searchParams.set("pgbouncer", "true");
  if (!u.searchParams.has("connect_timeout")) u.searchParams.set("connect_timeout", "15");
  return u.toString();
}

function step(n, text) {
  console.log(`\n[${n}/5] ${text}`);
}

try {
  const env = readEnv();
  const pooled = process.env.NEON_DATABASE_URL || env.NEON_DATABASE_URL;
  const direct = process.env.NEON_DIRECT_URL || env.NEON_DIRECT_URL;
  if (!pooled || !direct || !/^postgres(ql)?:\/\//.test(pooled) || !/^postgres(ql)?:\/\//.test(direct)) {
    throw new Error(
      "Ajoutez d'abord dans .env vos deux adresses Neon :\n" +
        '  NEON_DATABASE_URL="postgresql://...-pooler..."   (connexion « Pooled »)\n' +
        '  NEON_DIRECT_URL="postgresql://..."               (connexion directe, sans « -pooler »)',
    );
  }
  if (!pooled.includes("-pooler")) console.warn("Attention : NEON_DATABASE_URL ne contient pas « -pooler ». Copiez bien l'adresse « Pooled connection ».");

  let schema = fs.readFileSync(SCHEMA, "utf8");
  const alreadyPostgres = /provider\s*=\s*"postgresql"/.test(schema);

  // 1. Export
  step(1, "Export des données locales");
  if (alreadyPostgres) console.log("  Le schéma est déjà en PostgreSQL : export ignoré (prisma/export.json existant utilisé).");
  else if (dryRun) console.log("  (simulation) node scripts/export-data.cjs");
  else run("node scripts/export-data.cjs", { DATABASE_URL: env.DATABASE_URL || "file:./dev.db" });

  // 2. Schéma
  step(2, "Passage du schéma en PostgreSQL");
  if (!alreadyPostgres) {
    schema = schema.replace(
      /datasource db \{[\s\S]*?\}/,
      'datasource db {\n  provider  = "postgresql"\n  url       = env("DATABASE_URL")\n  directUrl = env("DIRECT_URL")\n}',
    );
    if (dryRun) console.log("  (simulation) nouveau bloc :\n" + schema.match(/datasource db \{[\s\S]*?\}/)[0]);
    else fs.writeFileSync(SCHEMA, schema);
  }
  console.log("  OK");

  // 3. .env
  step(3, "Mise à jour de .env");
  const lines = fs.readFileSync(ENV_FILE, "utf8").split(/\r?\n/);
  const out = [];
  for (const line of lines) {
    if (/^\s*DATABASE_URL\s*=/.test(line)) out.push(`# Ancienne base locale (SQLite) : ${line.trim()}`);
    else if (/^\s*DIRECT_URL\s*=/.test(line)) continue;
    else out.push(line);
  }
  const idx = out.findIndex((l) => l.startsWith("# Ancienne base locale"));
  const neonLines = [`DATABASE_URL="${withPoolerParams(pooled)}"`, `DIRECT_URL="${direct}"`];
  out.splice(idx >= 0 ? idx + 1 : 0, 0, ...neonLines);
  if (dryRun) console.log("  (simulation) DATABASE_URL → Neon (pooled), DIRECT_URL → Neon (directe)");
  else fs.writeFileSync(ENV_FILE, out.join("\n"));
  console.log("  OK");

  if (dryRun) {
    console.log("\nSimulation terminée : aucun fichier modifié.");
    process.exit(0);
  }

  const dbEnv = { DATABASE_URL: withPoolerParams(pooled), DIRECT_URL: direct };

  // 4. Tables
  step(4, "Création des tables sur Neon");
  try {
    run("npx prisma generate", dbEnv);
  } catch {
    throw new Error("« prisma generate » a échoué. Arrêtez « npm run dev » (Ctrl + C) puis relancez « npm run neon:migrer ».");
  }
  run("npx prisma db push --skip-generate", dbEnv);

  // 5. Import
  step(5, "Copie des données vers Neon");
  run("node scripts/import-data.cjs", dbEnv);

  console.log("\n✓ Terminé ! Votre portfolio utilise maintenant la base Neon. Relancez « npm run dev » pour vérifier.");
} catch (e) {
  console.error("\n✗ " + e.message);
  process.exit(1);
}
