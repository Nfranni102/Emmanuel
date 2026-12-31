import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { readFile } from "node:fs/promises";
import path from "node:path";

const prisma = new PrismaClient();

async function main() {
  // 1. Compte administrateur
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error("ADMIN_EMAIL et ADMIN_PASSWORD doivent être définis dans .env");
  const existingAdmin = await prisma.admin.findUnique({ where: { email } });
  if (!existingAdmin) {
    await prisma.admin.create({ data: { email, passwordHash: await bcrypt.hash(password, 12) } });
    console.log(`✓ Admin créé : ${email}`);
  } else {
    console.log(`• Admin déjà présent : ${email} (mot de passe inchangé)`);
  }

  // Le contenu n'est semé qu'une seule fois, pour ne jamais écraser ce que vous modifiez dans l'admin.
  if (await prisma.profile.findUnique({ where: { id: 1 } })) {
    console.log("• Contenu déjà présent : seed du contenu ignoré.");
    return;
  }

  // 2. Photo de profil
  let photoId: string | null = null;
  try {
    const data = await readFile(path.join(__dirname, "seed-assets", "photo.webp"));
    const media = await prisma.media.create({
      data: { filename: "emmanuel.webp", mimeType: "image/webp", size: data.length, data },
    });
    photoId = media.id;
  } catch {
    console.warn("! Photo introuvable dans prisma/seed-assets/photo.webp");
  }

  // 3. Profil (issu du CV)
  await prisma.profile.create({
    data: {
      id: 1,
      fullName: "N'Franni Yobouet Emmanuel",
      shortName: "Emmanuel",
      title: "Développeur Fullstack & IA",
      tagline: "Je conçois des applications web fiables et sécurisées, et j'y intègre l'IA pour les rendre plus intelligentes.",
      bio: "Développeur fullstack, je conçois des applications web fiables et sécurisées, et j'y intègre des modèles d'IA pour rendre vos applications plus intelligentes. Curieux et rigoureux, j'aime résoudre des problèmes concrets.",
      about:
        "Diplômé d'une licence en Génie Logiciel (mention Très bien) à l'Université de Technologie d'Abidjan, je travaille sur toute la chaîne : analyse des besoins, cahier des charges, modélisation UML selon la démarche AUP, puis développement, tests et sécurisation.\n\nJe poursuis aujourd'hui le bootcamp « Développeur Software – AI Powered » de GoMyCode, pour aller plus loin dans l'intégration de modèles d'IA et les agents dans des produits concrets.",
      email: "nfranniemmanuel.uta@gmail.com",
      phone: "+225 07 12 42 98 99",
      phone2: "+225 05 44 94 58 92",
      location: "Songon, Abidjan · Côte d'Ivoire",
      github: "https://github.com/Nfranni102",
      available: true,
      availabilityText: "Disponible pour un poste ou une mission",
      stats: "3|années de génie logiciel\nTB|mention en licence GL\n4|rôles gérés sur DGEM CDI",
      languages: "Français|Courant",
      hobbies: "Piano, Football, Gastronomie",
      marquee: "TypeScript, Next.js, React, NestJS, Node.js, Prisma, PostgreSQL, MySQL, MongoDB, Tailwind CSS, Agentic AI, Claude, Mistral AI",
      photoId,
    },
  });

  // 4. Expérience
  await prisma.experience.create({
    data: {
      role: "Développeur Fullstack (stagiaire)",
      company: "Direction Générale des Écoles Méthodistes (DGEM)",
      location: "Abidjan",
      period: "2026 · 3 mois",
      description:
        "Analyse des besoins et rédaction du cahier des charges.\nModélisation UML selon la démarche AUP.\nDéveloppement fullstack, tests et sécurisation de DGEM CDI (RBAC, JWT, bcrypt, Helmet).",
      order: 0,
    },
  });

  // 5. Formation
  await prisma.education.createMany({
    data: [
      {
        degree: "Bootcamp Développeur Software – AI Powered",
        school: "GoMyCode",
        period: "2026 – 2027",
        details: "En cours · 5 mois · Certificat à l'issue",
        current: true,
        order: 0,
      },
      {
        degree: "Licence Informatique, option Génie Logiciel",
        school: "Université de Technologie d'Abidjan",
        period: "2023 – 2026",
        details: "Mention Très bien",
        order: 1,
      },
      {
        degree: "Baccalauréat scientifique, série D",
        school: "Lycée Moderne Alassane Ouattara d'Anyama",
        period: "2023",
        details: "Mention Bien",
        order: 2,
      },
    ],
  });

  // 6. Compétences
  await prisma.skillGroup.createMany({
    data: [
      { name: "Frontend", items: "HTML / CSS, JavaScript, TypeScript, React, Next.js, Redux, Tailwind CSS", order: 0 },
      { name: "Backend", items: "Node.js, Express, NestJS, API REST, Postman, Prisma", order: 1 },
      { name: "Bases de données", items: "MongoDB, MySQL, PostgreSQL", order: 2 },
      { name: "Intelligence artificielle", items: "ChatGPT, GitHub Copilot, Claude, Mistral AI, Cursor, DeepSeek, Gemini, Agentic AI", order: 3 },
      { name: "Outils & méthodes", items: "Git, GitHub, GitLab, VS Code, Draw.io, UML, AUP", order: 4 },
    ],
  });

  // 7. Projet
  await prisma.project.create({
    data: {
      slug: "dgem-cdi",
      title: "DGEM CDI · Bibliothèque numérique scolaire",
      year: "2026",
      context: "Projet de fin de cycle · DGEM",
      role: "Développeur fullstack : analyse, conception UML, développement, tests et sécurité",
      summary:
        "Plateforme du réseau des écoles méthodistes : quatre rôles, modération des ressources, liseuse PDF et streaming vidéo.",
      description:
        "## Le contexte\nLa Direction Générale des Écoles Méthodistes avait besoin d'une bibliothèque numérique commune à tout son réseau d'établissements, pour partager des ressources pédagogiques de manière contrôlée.\n\n## Ce que j'ai fait\n- Analyse des besoins et rédaction du cahier des charges\n- Modélisation UML selon la démarche AUP\n- Développement fullstack avec Next.js, NestJS et Prisma sur MySQL\n- Gestion de quatre rôles avec un contrôle d'accès RBAC\n- Modération des ressources avant publication\n- Liseuse PDF intégrée et streaming vidéo\n\n## Sécurité\nAuthentification par JWT, mots de passe hachés avec bcrypt, en-têtes HTTP durcis avec Helmet et permissions vérifiées côté serveur pour chaque rôle.",
      techs: "Next.js, NestJS, Prisma, MySQL, TypeScript",
      featured: true,
      published: true,
      order: 0,
    },
  });

  console.log("✓ Contenu initial créé à partir du CV.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
