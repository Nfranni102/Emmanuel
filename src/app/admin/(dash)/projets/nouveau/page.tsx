import { PageHeader } from "@/components/admin/ui";
import { ProjectForm } from "@/components/admin/project-form";

export default function NewProject() {
  return (
    <>
      <PageHeader title="Nouveau projet" description="Remplissez l'essentiel ; vous pourrez enrichir la page plus tard." />
      <ProjectForm />
    </>
  );
}
