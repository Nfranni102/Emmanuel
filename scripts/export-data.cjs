// Exporte tout le contenu de la base actuelle (SQLite) dans prisma/export.json.
// Utilisé par « npm run neon:migrer » avant le passage à PostgreSQL (Neon).
const fs = require("fs");
const path = require("path");
const { PrismaClient } = require("@prisma/client");

// Ordre important : les tables référencées d'abord.
const MODELS = ["admin", "media", "profile", "project", "projectImage", "experience", "education", "skillGroup", "message", "certificate"];

function encode(value) {
  if (value instanceof Date) return { $date: value.toISOString() };
  if (value instanceof Uint8Array) return { $bytes: Buffer.from(value).toString("base64") };
  return value;
}

(async () => {
  const prisma = new PrismaClient();
  const out = { exportedAt: new Date().toISOString(), tables: {} };
  for (const model of MODELS) {
    const rows = await prisma[model].findMany();
    out.tables[model] = rows.map((row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, encode(v)])));
    console.log(`  • ${model} : ${rows.length}`);
  }
  await prisma.$disconnect();
  const file = path.join(__dirname, "..", "prisma", "export.json");
  fs.writeFileSync(file, JSON.stringify(out));
  console.log(`  Export enregistré dans prisma/export.json (${(fs.statSync(file).size / 1024 / 1024).toFixed(1)} Mo)`);
})().catch((e) => {
  console.error("Échec de l'export :", e.message);
  process.exit(1);
});
