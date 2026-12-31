import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const projects = await prisma.project.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } });
  return [
    { url: base, changeFrequency: "monthly", priority: 1 },
    ...projects.map((p) => ({ url: `${base}/projets/${p.slug}`, lastModified: p.updatedAt, priority: 0.8 })),
  ];
}
