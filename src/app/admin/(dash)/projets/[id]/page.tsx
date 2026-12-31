import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/ui";
import { ProjectForm } from "@/components/admin/project-form";
import { ConfirmButton } from "@/components/admin/buttons";
import { deleteProject } from "../../../actions";

export default async function EditProject({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> }) {
  const [{ id }, { ok }] = await Promise.all([params, searchParams]);
  const project = await prisma.project.findUnique({ where: { id }, include: { images: { orderBy: { order: "asc" } } } });
  if (!project) notFound();

  return (
    <>
      <PageHeader
        title="Modifier le projet"
        description={project.title}
        actions={<ConfirmButton action={deleteProject} fields={{ id: project.id }} message={`Supprimer « ${project.title} » et ses images ?`}>Supprimer</ConfirmButton>}
      />
      <ProjectForm key={project.updatedAt.toISOString()} project={project} gallery={project.images.map((i) => i.mediaId)} saved={ok === "1"} />
    </>
  );
}
