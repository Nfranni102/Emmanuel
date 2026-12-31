import {
  siAnthropic,
  siClaude,
  siCss,
  siCursor,
  siDeepseek,
  siDiagramsdotnet,
  siExpress,
  siGit,
  siGithub,
  siGithubcopilot,
  siGitlab,
  siGooglegemini,
  siHtml5,
  siJavascript,
  siJsonwebtokens,
  siMistralai,
  siMongodb,
  siMysql,
  siNestjs,
  siNextdotjs,
  siNodedotjs,
  siPostgresql,
  siPostman,
  siPrisma,
  siReact,
  siRedux,
  siTailwindcss,
  siTypescript,
  siDocker,
  siKubernetes,
  siTerraform,
  siPrometheus,
  siGrafana,
  siLinux,
  siGnubash,
  siVitest,
  siMongoose,
  siBootstrap,
  siAxios,
  siReactrouter,
  siCloudinary,
  siNetlify,
  siRender,
  siVercel,
  siNeon,
  siOllama,
} from "simple-icons";
import { cn } from "@/lib/utils";

type Brand = { path: string; hex: string };

/** Logos officiels (Simple Icons, CC0). Clés normalisées : minuscules, sans espaces ni ponctuation. */
const BRANDS: Record<string, Brand> = {
  html: siHtml5, htmlcss: siHtml5, html5: siHtml5,
  css: siCss, css3: siCss,
  javascript: siJavascript, js: siJavascript,
  typescript: siTypescript, ts: siTypescript,
  react: siReact, reactjs: siReact,
  nextjs: siNextdotjs, next: siNextdotjs,
  redux: siRedux,
  tailwind: siTailwindcss, tailwindcss: siTailwindcss,
  nodejs: siNodedotjs, node: siNodedotjs,
  express: siExpress, expressjs: siExpress,
  nestjs: siNestjs, nest: siNestjs,
  postman: siPostman,
  prisma: siPrisma,
  mongodb: siMongodb,
  mysql: siMysql,
  postgresql: siPostgresql, postgres: siPostgresql,
  githubcopilot: siGithubcopilot, copilot: siGithubcopilot,
  claude: siClaude,
  anthropic: siAnthropic,
  mistral: siMistralai, mistralai: siMistralai,
  cursor: siCursor,
  deepseek: siDeepseek,
  gemini: siGooglegemini, googlegemini: siGooglegemini,
  git: siGit,
  github: siGithub,
  gitlab: siGitlab,
  drawio: siDiagramsdotnet, diagramsnet: siDiagramsdotnet,
  jwt: siJsonwebtokens,
  javascriptes6: siJavascript, es6: siJavascript,
  docker: siDocker, dockercompose: siDocker,
  kubernetes: siKubernetes, k8s: siKubernetes,
  terraform: siTerraform,
  prometheus: siPrometheus, promql: siPrometheus,
  grafana: siGrafana,
  linux: siLinux,
  bash: siGnubash, shell: siGnubash,
  gitlabci: siGitlab,
  vitest: siVitest,
  mongoose: siMongoose,
  bootstrap: siBootstrap,
  axios: siAxios,
  reactrouter: siReactrouter,
  reactdevtools: siReact,
  cloudinary: siCloudinary,
  netlify: siNetlify,
  render: siRender,
  vercel: siVercel,
  neon: siNeon,
  ollama: siOllama,
};

/** Icônes génériques (pas de logo officiel disponible) : tracés neutres, pas d'imitation de marque. */
const GENERIC: Record<string, React.ReactNode> = {
  chat: <path d="M4 5h16v11H8l-4 4zM8 9h8M8 12h5" />,
  code: <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />,
  diagram: <path d="M3 3h7v5H3zM14 16h7v5h-7zM6.5 8v5.5H17.5V16M14 5.5h4v5" />,
  api: <path d="M4 12h4m8 0h4M12 4v4m0 8v4M8.5 8.5l7 7m0-7-7 7" />,
  cycle: <path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3M18 3v4h-4M6 21v-4h4" />,
  agent: <path d="M12 3l1.8 4.6L18 9.5l-4.2 1.9L12 16l-1.8-4.6L6 9.5l4.2-1.9zM18.5 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" />,
  shield: <path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6zM9 12l2 2 4-4" />,
  cloud: <path d="M7 18h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 8.6 4.75 4.75 0 0 0 7 18z" />,
  check: <path d="M4 12.5l5 5L20 6.5" />,
  server: <path d="M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01" />,
  doc: <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" />,
  file: <path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v4h16v-4" />,
};
const GENERIC_MAP: Record<string, keyof typeof GENERIC> = {
  chatgpt: "chat", openai: "chat",
  vscode: "code", visualstudiocode: "code",
  uml: "diagram",
  apirest: "api", rest: "api", api: "api", restapi: "api",
  aup: "cycle", agile: "cycle", scrum: "cycle",
  agenticai: "agent", ia: "agent", ai: "agent",
  helmet: "shield", bcrypt: "shield", rbac: "shield",
  awsiam: "shield", iam: "shield", secretskubernetes: "shield",
  aws: "cloud", awseks: "cloud", awsec2s3rdslambdavpc: "cloud", cloudformation: "cloud", microsoftazure: "cloud", azure: "cloud",
  testsunitaires: "check", testsdecomposants: "check", testsdapi: "check", tests: "check",
  runnersautoheberges: "server",
  cahierdescharges: "doc",
  multer: "file",
  gitops: "cycle",
  promptengineering: "agent",
};

const normalize = (name: string) =>
  name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");

function luminance(hex: string) {
  const c = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

/**
 * Logo d'une technologie. Les logos noirs ou très clairs (Next.js, GitHub…) prennent la couleur du texte
 * pour rester visibles en mode clair comme en mode sombre. `mono` force la couleur du texte.
 */
export function TechIcon({ name, size = 18, mono = false, className }: { name: string; size?: number; mono?: boolean; className?: string }) {
  const key = normalize(name);
  const brand = BRANDS[key];
  if (brand) {
    const lum = luminance(brand.hex);
    const color = mono || lum < 0.06 || lum > 0.8 ? "currentColor" : `#${brand.hex}`;
    return (
      <svg role="img" aria-hidden width={size} height={size} viewBox="0 0 24 24" fill={color} className={cn("shrink-0", className)}>
        <path d={brand.path} />
      </svg>
    );
  }
  const generic = GENERIC_MAP[key];
  if (generic) {
    return (
      <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={cn("shrink-0", !mono && "text-accent-ink", className)}>
        {GENERIC[generic]}
      </svg>
    );
  }
  // Aucun logo connu : monogramme.
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: size * 0.5 }}
      className={cn("grid shrink-0 place-items-center rounded-[5px] border border-current font-mono font-bold leading-none", className)}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}

/** Puce « logo + nom » utilisée pour les compétences et les stacks de projet. */
export function TechChip({ name, size = "md", className }: { name: string; size?: "sm" | "md"; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-xl border border-rule bg-card text-ink transition-colors hover:border-ink/40",
        size === "sm" ? "px-2.5 py-1.5 text-[13px]" : "px-3 py-2 text-sm",
        className,
      )}
    >
      <TechIcon name={name} size={size === "sm" ? 14 : 17} />
      {name}
    </span>
  );
}
