"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { TechIcon } from "@/components/tech-icon";

/**
 * Animation d'entrée (motion design), environ 21 secondes, en six temps :
 * 00 terminal · 01 code · 02 IA · 03 pipeline · 04 cloud · 05 signature (monogramme), puis double rideau.
 * — « Passer l'intro », Échap ou Entrée la coupent à tout moment.
 * — Visite suivante dans la session : seulement la signature (version courte).
 * — Désactivée si l'utilisateur préfère réduire les animations (géré dans <head>).
 */
const SCENES = [
  { key: "boot", label: "Démarrage", ms: 4000 },
  { key: "code", label: "Code", ms: 3700 },
  { key: "ai", label: "IA", ms: 3500 },
  { key: "ship", label: "Pipeline", ms: 3800 },
  { key: "cloud", label: "Cloud", ms: 3500 },
  { key: "sign", label: "Signature", ms: 2900 },
] as const;
const TOTAL = SCENES.reduce((n, s) => n + s.ms, 0);
const LEAVE_MS = 1150;

const CODE = [
  "export default function Projet({ data }) {",
  "  const [etat, setEtat] = useState(\"pret\");",
  "  return <Carte titre={data.titre} stack={data.stack} />;",
  "}",
  "",
  "app.post(\"/api/projets\", auth, async (req, res) => {",
  "  const projet = await Projet.create(req.body);",
  "  res.status(201).json(projet);",
  "});",
  "",
  "const reponse = await claude.messages.create({ ... });",
  "test(\"affiche la carte\", () => expect(rendu).toBeTruthy());",
  "",
  "FROM node:22-alpine",
  "RUN npm ci && npm run build",
  "CMD [\"npm\", \"start\"]",
];
const STAGES = ["Code", "Test", "Build", "Image", "Deploy"];

export function Intro({ name, title, location }: { name: string; title: string; location: string }) {
  const [phase, setPhase] = useState<"play" | "leave" | "done">("play");
  const [scene, setScene] = useState(-1); // -1 : rien avant le montage (évite un flash côté serveur)
  const [brief, setBrief] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const raf = useRef(0);
  const timers = useRef<number[]>([]);
  const leaving = useRef(false);

  const parts = name.trim().split(/\s+/);
  const initials = { first: parts[0]?.replace(/[^A-Za-zÀ-ÿ]/g, "").charAt(0) || "N", last: parts.at(-1)?.charAt(0) || "E" };
  const handle = parts.map((p) => p.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "")).filter(Boolean).join("-");

  const leave = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    cancelAnimationFrame(raf.current);
    timers.current.forEach(clearTimeout);
    rootRef.current?.style.setProperty("--p", "1");
    if (counterRef.current) counterRef.current.textContent = "100";
    const html = document.documentElement;
    setPhase("leave");
    html.classList.remove("intro-lock");
    window.dispatchEvent(new Event("intro:leave"));
    window.setTimeout(() => {
      html.setAttribute("data-intro", "done");
      setPhase("done");
    }, LEAVE_MS);
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    const mode = html.getAttribute("data-intro");
    if (mode !== "full" && mode !== "brief") {
      setPhase("done");
      return;
    }
    try { sessionStorage.setItem("intro-seen", "1"); } catch {}

    const isBrief = mode === "brief";
    setBrief(isBrief);
    const startScene = isBrief ? SCENES.length - 1 : 0;
    setScene(startScene);
    const duration = isBrief ? 1500 : TOTAL;
    const start = performance.now();

    // Enchaînement des scènes
    if (!isBrief) {
      let at = 0;
      SCENES.forEach((s, i) => {
        if (i > 0) timers.current.push(window.setTimeout(() => setScene(i), at));
        at += s.ms;
      });
    }
    timers.current.push(window.setTimeout(leave, duration));

    // Progression globale (compteur, barre, segments)
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      rootRef.current?.style.setProperty("--p", t.toFixed(4));
      if (counterRef.current) counterRef.current.textContent = String(Math.round(t * 100)).padStart(3, "0");
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);

    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" || e.key === "Enter") leave(); };
    window.addEventListener("keydown", onKey);
    const pending = timers.current;
    return () => {
      cancelAnimationFrame(raf.current);
      pending.forEach(clearTimeout);
      window.removeEventListener("keydown", onKey);
    };
  }, [leave]);

  if (phase === "done") return null;
  const current = scene >= 0 ? SCENES[scene] : null;

  return (
    <div
      ref={rootRef}
      className="intro"
      data-leaving={phase === "leave" || undefined}
      data-brief={brief || undefined}
      role="dialog"
      aria-modal="true"
      aria-label="Animation d'introduction"
    >
      <div className="intro-accent" />
      <div className="intro-panel">
        <div className="intro-grid" aria-hidden />

        {/* Bandeaux */}
        <div className="intro-row intro-top" aria-hidden>
          <span>{name}</span>
          <span className="intro-hide-sm">Portfolio — Édition {new Date().getFullYear()}</span>
        </div>

        {/* ─── 00 · Terminal ─── */}
        {current?.key === "boot" && (
          <section className="intro-scene" style={{ ["--dur" as string]: `${SCENES[0].ms}ms` }} aria-hidden>
            <div className="term">
              <div className="term-bar"><i /><i /><i /><span>~/portfolio — zsh</span></div>
              <div className="term-body">
                <p><span className="term-ps">$</span> <span className="type" style={{ ["--n" as string]: 6, ["--t" as string]: "0.2s" }}>whoami</span></p>
                <p className="term-out" style={{ ["--t" as string]: "0.75s" }}>{handle}</p>
                <p><span className="term-ps">$</span> <span className="type" style={{ ["--n" as string]: 16, ["--t" as string]: "1.05s" }}>cat mission.txt</span></p>
                <p className="term-out term-accent" style={{ ["--t" as string]: "1.85s" }}>du code au cloud.</p>
                <p><span className="term-ps">$</span> <span className="type" style={{ ["--n" as string]: 24, ["--t" as string]: "2.15s" }}>./lancer --edition 2026</span><span className="term-caret" /></p>
                <p className="term-out" style={{ ["--t" as string]: "3.0s" }}>▸ compilation du portfolio… <b>ok</b></p>
              </div>
            </div>
          </section>
        )}

        {/* ─── 01 · Code ─── */}
        {current?.key === "code" && (
          <section className="intro-scene" style={{ ["--dur" as string]: `${SCENES[1].ms}ms` }} aria-hidden>
            <pre className="code-rain">{[...CODE, ...CODE].join("\n")}</pre>
            <p className="scene-kicker">01 — Je construis</p>
            <h2 className="scene-word">Code<span>.</span></h2>
            <p className="scene-sub">Interfaces, API et bases de données, du premier composant au dernier test.</p>
            <ul className="scene-chips">
              {["React", "Next.js", "TypeScript", "Node.js", "MongoDB"].map((t, i) => (
                <li key={t} style={{ ["--i" as string]: i }}><TechIcon name={t} size={18} mono />{t}</li>
              ))}
            </ul>
          </section>
        )}

        {/* ─── 02 · IA ─── */}
        {current?.key === "ai" && (
          <section className="intro-scene" style={{ ["--dur" as string]: `${SCENES[2].ms}ms` }} aria-hidden>
            <div className="ai-orbit">
              {["Claude", "Gemini", "GitHub Copilot", "Cursor", "Mistral AI", "DeepSeek"].map((t, i) => (
                <span key={t} className="ai-sat" style={{ ["--a" as string]: `${i * 60}deg`, ["--i" as string]: i }}><span><TechIcon name={t} size={22} mono /></span></span>
              ))}
              <svg className="ai-star" viewBox="0 0 24 24" aria-hidden><path d="M12 1.5l2.6 7.9 7.9 2.6-7.9 2.6L12 22.5l-2.6-7.9L1.5 12l7.9-2.6z" /></svg>
            </div>
            <p className="scene-kicker">02 — Avec l&apos;IA</p>
            <h2 className="scene-word scene-serif">augmenté<span>.</span></h2>
            <p className="scene-sub">L&apos;IA comme copilote. La relecture et la rigueur comme méthode.</p>
          </section>
        )}

        {/* ─── 03 · Pipeline ─── */}
        {current?.key === "ship" && (
          <section className="intro-scene" style={{ ["--dur" as string]: `${SCENES[3].ms}ms` }} aria-hidden>
            <p className="scene-kicker">03 — Je livre</p>
            <h2 className="scene-word">Ship<span>.</span></h2>
            <ol className="pipe">
              <span className="pipe-track"><span className="pipe-fill" /><span className="pipe-packet" /></span>
              {STAGES.map((s, i) => (
                <li key={s} style={{ ["--i" as string]: i }}>
                  <span className="pipe-node">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                  </span>
                  <span className="pipe-label">{s}</span>
                </li>
              ))}
            </ol>
            <p className="scene-sub">Tests, conteneurs Docker et pipelines CI/CD : chaque commit part en production.</p>
          </section>
        )}

        {/* ─── 04 · Cloud ─── */}
        {current?.key === "cloud" && (
          <section className="intro-scene" style={{ ["--dur" as string]: `${SCENES[4].ms}ms` }} aria-hidden>
            <div className="cluster">
              <span className="cluster-wheel"><TechIcon name="Kubernetes" size={86} mono /></span>
              {Array.from({ length: 12 }).map((_, i) => (
                <span key={i} className="pod" style={{ ["--a" as string]: `${i * 30}deg`, ["--i" as string]: i }} />
              ))}
            </div>
            <p className="scene-kicker">04 — Je fais tourner · chapitre 2027</p>
            <h2 className="scene-word">Cloud<span className="scene-serif-inline"> native</span><span>.</span></h2>
            <ul className="scene-chips">
              {["Kubernetes", "AWS", "Terraform", "Prometheus", "Grafana"].map((t, i) => (
                <li key={t} style={{ ["--i" as string]: i }}><TechIcon name={t} size={18} mono />{t}</li>
              ))}
            </ul>
          </section>
        )}

        {/* ─── 05 · Signature ─── */}
        {current?.key === "sign" && (
          <section className="intro-scene intro-sign" style={{ ["--dur" as string]: brief ? "1500ms" : `${SCENES[5].ms}ms` }} aria-hidden>
            <div className="intro-mono">
              <span className="intro-n">{initials.first}</span>
              <span className="intro-e">{initials.last}</span>
              <span className="intro-scan" />
            </div>
            <p className="intro-caption">{title}</p>
          </section>
        )}

        {/* Bas : compteur · chapitres · passer */}
        <div className="intro-row intro-bottom">
          <span className="intro-counter" aria-hidden><span ref={counterRef}>000</span><sup>%</sup></span>
          {!brief && (
            <div className="intro-chapters intro-hide-sm" aria-hidden>
              <span className="intro-chapter-label">{String(Math.max(scene, 0)).padStart(2, "0")} · {current?.label ?? ""}</span>
              <div className="intro-segs">
                {SCENES.map((s, i) => (
                  <span key={s.key} className="intro-seg" data-state={i < scene ? "done" : i === scene ? "now" : undefined} style={{ ["--ms" as string]: `${s.ms}ms` }}><i /></span>
                ))}
              </div>
              <span className="intro-hide-md">{location}</span>
            </div>
          )}
          <button type="button" onClick={leave} className="intro-skip" autoFocus>
            Passer l&apos;intro <span aria-hidden>→</span>
            <kbd aria-hidden>Échap</kbd>
          </button>
        </div>
        <div className="intro-bar" aria-hidden />
      </div>
    </div>
  );
}
