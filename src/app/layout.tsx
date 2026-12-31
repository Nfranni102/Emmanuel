import type { Metadata, Viewport } from "next";
import { Archivo, Instrument_Serif, JetBrains_Mono, Manrope } from "next/font/google";
import { getProfile } from "@/lib/data";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  const name = profile?.fullName ?? "Portfolio";
  const title = `${name} · ${profile?.title ?? "Développeur"}`;
  const description = profile?.bio ?? "";
  const image = profile?.photoId ? `/api/media/${profile.photoId}` : undefined;
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: { default: title, template: `%s · ${name}` },
    description,
    authors: [{ name }],
    openGraph: { type: "website", locale: "fr_FR", title, description, images: image ? [image] : undefined },
    twitter: { card: "summary_large_image", title, description },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4efe6" },
    { media: "(prefers-color-scheme: dark)", color: "#12100e" },
  ],
};

// Exécuté avant l'affichage : thème, puis choix du mode d'intro (complète, courte ou aucune).
const headScript = `(function(){var d=document.documentElement;
try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))d.classList.add('dark')}catch(e){}
try{if(location.pathname.indexOf('/admin')!==0){var m='full';if(matchMedia('(prefers-reduced-motion: reduce)').matches)m='off';else{try{if(sessionStorage.getItem('intro-seen'))m='brief'}catch(e){}}
d.setAttribute('data-intro',m);if(m!=='off'){d.classList.add('intro-lock');setTimeout(function(){d.classList.remove('intro-lock');if(d.getAttribute('data-intro')!=='done')d.setAttribute('data-intro','done')},m==='full'?27000:7000)}}}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      suppressHydrationWarning
      className={`${archivo.variable} ${instrument.variable} ${jetbrains.variable} ${manrope.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important;clip-path:none!important}.sw>span,.draw-x,.badge-pop,.stagger>*,[data-clip] img{opacity:1!important;transform:none!important}[data-clip]{clip-path:none!important}`}</style>
        </noscript>
      </head>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
