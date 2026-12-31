// Importe prisma/export.json dans la base indiquée par DATABASE_URL (ex. Neon).
// Refuse d'écraser une base qui contient déjà un profil (ajoutez --force pour la vider d'abord).
const fs = require("fs");
const path = require("path");
const { PrismaClient } = require("@prisma/client");

const MODELS = ["admin", "media", "profile", "project", "projectImage", "experience", "education", "skillGroup", "message", "certificate"];

function decode(value) {
  if (value && typeof value === "object" && "$date" in value) return new Date(value.$date);
  if (value && typeof value === "object" && "$bytes" in value) return Buffer.from(value.$bytes, "base64");
  return value;
}

(async () => {
  const file = path.join(__dirname, "..", "prisma", "export.json");
  if (!fs.existsSync(file)) throw new Error("prisma/export.json introuvable : lancez d'abord l'export.");
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  const prisma = new PrismaClient();

  if (await prisma.profile.count()) {
    if (!process.argv.includes("--force")) throw new Error("La base cible contient déjà des données. Relancez avec --force pour la remplacer.");
    for (const model of [...MODELS].reverse()) await prisma[model].deleteMany();
  }

  for (const model of MODELS) {
    const rows = (data.tables[model] ?? []).map((row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, decode(v)])));
    if (model === "media") {
      // Un par un : les fichiers peuvent être lourds.
      for (const row of rows) await prisma.media.create({ data: row });
    } else {
      for (let i = 0; i < rows.length; i += 200) await prisma[model].createMany({ data: rows.slice(i, i + 200) });
    }
    console.log(`  • ${model} : ${rows.length}`);
  }
  await prisma.$disconnect();
  console.log("  Import terminé.");
})().catch((e) => {
  console.error("Échec de l'import :", e.message);
  process.exit(1);
});
