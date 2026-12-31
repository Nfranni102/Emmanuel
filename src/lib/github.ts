import "server-only";

/**
 * Labo GitHub : dépôts publics du profil, classés automatiquement en « exercices de formation »
 * (checkpoints, ateliers, corrections…) et « projets ». Les données sont mises en cache 1 h.
 * Un jeton GITHUB_TOKEN (facultatif) relève la limite de l'API, sinon 60 requêtes/heure suffisent.
 */

export type LabRepo = {
  name: string;
  title: string;
  label: string; // Checkpoint, Atelier, Correction, Exercice, Projet
  kind: "exercice" | "projet";
  description: string;
  url: string;
  demo: string;
  language: string;
  techs: string[];
  stars: number;
  pushedAt: string;
};

export type Lab = {
  user: string;
  profileUrl: string;
  repos: LabRepo[];
  activity: number[]; // contributions par jour, 84 derniers jours (du plus ancien à aujourd'hui)
  languages: { name: string; count: number }[];
  lastPush: string | null;
};

const TOKENS: Record<string, string> = {
  html: "HTML", html5: "HTML", css: "CSS", css3: "CSS", js: "JavaScript", javascript: "JavaScript", ts: "TypeScript",
  typescript: "TypeScript", tailwind: "Tailwind CSS", tailwindcss: "Tailwind CSS", react: "React", reactjs: "React",
  next: "Next.js", nextjs: "Next.js", node: "Node.js", nodejs: "Node.js", express: "Express", mongo: "MongoDB",
  mongodb: "MongoDB", git: "Git", github: "GitHub", bootstrap: "Bootstrap", redux: "Redux", api: "API", docker: "Docker",
  sql: "SQL", mysql: "MySQL", postgres: "PostgreSQL", jest: "Jest", vitest: "Vitest", vue: "Vue", sass: "Sass",
};
// Technologies reconnues dans le nom du dépôt → nom utilisé par les logos
const TECH_ICON: Record<string, string> = {
  HTML: "HTML5", CSS: "CSS3", JavaScript: "JavaScript", TypeScript: "TypeScript", "Tailwind CSS": "Tailwind CSS", React: "React",
  "Next.js": "Next.js", "Node.js": "Node.js", Express: "Express", MongoDB: "MongoDB", Git: "Git", GitHub: "GitHub",
  Bootstrap: "Bootstrap", Redux: "Redux", Docker: "Docker", MySQL: "MySQL", PostgreSQL: "PostgreSQL", Jest: "Jest", Vitest: "Vitest",
  Vue: "Vue.js", Sass: "Sass",
};
const LANG_ICON: Record<string, string> = { HTML: "HTML5", CSS: "CSS3", SCSS: "Sass", Vue: "Vue.js", Shell: "Bash" };

function classify(name: string, topics: string[]): { label: string; kind: "exercice" | "projet" } {
  const t = topics.map((x) => x.toLowerCase());
  if (t.includes("projet") || t.includes("project")) return { label: "Projet", kind: "projet" };
  if (/checkpoint/i.test(name)) return { label: "Checkpoint", kind: "exercice" };
  if (/correction/i.test(name)) return { label: "Correction", kind: "exercice" };
  if (/atelier|workshop/i.test(name)) return { label: "Atelier", kind: "exercice" };
  if (/exercice|exercise|\bexos?\b|\btp\b|\btd\b|kata|challenge|quiz|sans[-_ ]code/i.test(name.replace(/[-_]/g, " ")) ||
      t.some((x) => ["exercice", "exercise", "formation", "gomycode", "bootcamp", "checkpoint"].includes(x))) {
    return { label: "Exercice", kind: "exercice" };
  }
  return { label: "Projet", kind: "projet" };
}

function words(name: string) {
  return name.replace(/check[-_ ]?point/gi, "checkpoint").replace(/([a-z])([A-Z])/g, "$1 $2").split(/[-_.\s]+/).filter(Boolean);
}

function humanize(name: string) {
  const out = words(name).map((w) => TOKENS[w.toLowerCase()] ?? w.toLowerCase());
  const s = out.join(" ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function techsOf(name: string, language: string | null, topics: string[]) {
  const found = new Set<string>();
  for (const w of [...words(name), ...topics]) {
    const tok = TOKENS[w.toLowerCase()];
    if (tok && TECH_ICON[tok]) found.add(TECH_ICON[tok]);
  }
  if (language) found.add(LANG_ICON[language] ?? language);
  return [...found].slice(0, 4);
}

export function githubUser(url: string): string | null {
  const m = url.match(/github\.com\/([A-Za-z0-9-]{1,39})(?:[/?#]|$)/);
  return m ? m[1] : null;
}

type ApiRepo = {
  name: string; description: string | null; html_url: string; homepage: string | null; language: string | null;
  stargazers_count: number; pushed_at: string; fork: boolean; archived: boolean; has_pages: boolean; topics?: string[];
};
type ApiEvent = { type: string; created_at: string; payload?: { size?: number; commits?: unknown[] } };

async function gh<T>(path: string): Promise<T | null> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "portfolio-labo",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const res = await fetch(`https://api.github.com${path}`, { headers, next: { revalidate: 3600 } });
    if (!res.ok) {
      console.warn(`[github] ${path} → ${res.status}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (e) {
    console.warn("[github] indisponible :", (e as Error).message);
    return null;
  }
}

export async function getLab(githubUrl: string, exclude = ""): Promise<Lab | null> {
  const user = githubUser(githubUrl);
  if (!user) return null;
  const hidden = new Set(exclude.split(/[\n,]+/).map((x) => x.trim().toLowerCase()).filter(Boolean));

  const [raw, events] = await Promise.all([
    gh<ApiRepo[]>(`/users/${user}/repos?per_page=100&sort=pushed&type=owner`),
    gh<ApiEvent[]>(`/users/${user}/events/public?per_page=100`),
  ]);
  if (!raw || !Array.isArray(raw)) return null;

  const repos: LabRepo[] = raw
    .filter((r) => !r.fork && !r.archived && r.name.toLowerCase() !== user.toLowerCase() && !hidden.has(r.name.toLowerCase()))
    .map((r) => {
      const topics = r.topics ?? [];
      const { label, kind } = classify(r.name, topics);
      const demo = r.homepage?.startsWith("http") ? r.homepage : r.has_pages ? `https://${user.toLowerCase()}.github.io/${r.name}/` : "";
      return {
        name: r.name,
        title: humanize(r.name),
        label,
        kind,
        description: r.description ?? "",
        url: r.html_url,
        demo,
        language: r.language ?? "",
        techs: techsOf(r.name, r.language, topics),
        stars: r.stargazers_count,
        pushedAt: r.pushed_at,
      };
    });

  // Activité : commits poussés par jour sur les 84 derniers jours (événements publics), sinon dates de dernière mise à jour
  const DAYS = 84;
  const activity = new Array<number>(DAYS).fill(0);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const slot = (iso: string) => {
    const d = new Date(iso);
    d.setUTCHours(0, 0, 0, 0);
    const diff = Math.round((today.getTime() - d.getTime()) / 86_400_000);
    return diff >= 0 && diff < DAYS ? DAYS - 1 - diff : -1;
  };
  if (events && Array.isArray(events) && events.length) {
    for (const e of events) {
      const i = slot(e.created_at);
      if (i < 0) continue;
      activity[i] += e.type === "PushEvent" ? Math.max(1, e.payload?.size ?? e.payload?.commits?.length ?? 1) : e.type === "CreateEvent" ? 1 : 0;
    }
  } else {
    for (const r of repos) {
      const i = slot(r.pushedAt);
      if (i >= 0) activity[i] += 1;
    }
  }

  const langCount = new Map<string, number>();
  repos.forEach((r) => r.language && langCount.set(r.language, (langCount.get(r.language) ?? 0) + 1));
  const languages = [...langCount.entries()].sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }));

  return {
    user,
    profileUrl: `https://github.com/${user}`,
    repos,
    activity,
    languages,
    lastPush: repos[0]?.pushedAt ?? null,
  };
}
