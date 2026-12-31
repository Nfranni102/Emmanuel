import "server-only";
import { cache } from "react";
import { prisma } from "./prisma";

export const getProfile = cache(async () => prisma.profile.findUnique({ where: { id: 1 } }));

export const getPublishedProjects = cache(async () =>
  prisma.project.findMany({
    where: { published: true },
    orderBy: [{ featured: "desc" }, { order: "asc" }, { createdAt: "desc" }],
    include: { images: { orderBy: { order: "asc" } } },
  }),
);

export const getProjectBySlug = cache(async (slug: string) =>
  prisma.project.findFirst({
    where: { slug, published: true },
    include: { images: { orderBy: { order: "asc" } } },
  }),
);

export const getCertificates = cache(async () =>
  prisma.certificate.findMany({ where: { published: true }, orderBy: [{ order: "asc" }, { createdAt: "desc" }] }),
);

export async function getSiteData() {
  const [profile, projects, experiences, educations, skills, certificates] = await Promise.all([
    getProfile(),
    getPublishedProjects(),
    prisma.experience.findMany({ orderBy: { order: "asc" } }),
    prisma.education.findMany({ orderBy: { order: "asc" } }),
    prisma.skillGroup.findMany({ orderBy: { order: "asc" } }),
    getCertificates(),
  ]);
  return { profile, projects, experiences, educations, skills, certificates };
}
