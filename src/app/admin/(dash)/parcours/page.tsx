import type { Education, Experience } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { Card, Input, PageHeader, Textarea, Toggle } from "@/components/admin/ui";
import { ConfirmButton, SubmitButton } from "@/components/admin/buttons";
import { deleteEducation, deleteExperience, saveEducation, saveExperience } from "../../actions";

export default async function JourneyAdmin() {
  const [experiences, educations] = await Promise.all([
    prisma.experience.findMany({ orderBy: { order: "asc" } }),
    prisma.education.findMany({ orderBy: { order: "asc" } }),
  ]);

  return (
    <>
      <PageHeader title="Parcours" description="Expériences professionnelles et formations, affichées dans la section Parcours." />

      <h2 className="mb-4 mt-2 font-mono text-xs uppercase tracking-[0.2em] text-muted">Expériences</h2>
      <div className="space-y-4">
        {experiences.map((e) => (
          <Card key={e.id}>
            <ExperienceForm exp={e} />
          </Card>
        ))}
        <Card title="Ajouter une expérience" className="border-dashed">
          <ExperienceForm />
        </Card>
      </div>

      <h2 className="mb-4 mt-12 font-mono text-xs uppercase tracking-[0.2em] text-muted">Formations</h2>
      <div className="space-y-4">
        {educations.map((e) => (
          <Card key={e.id}>
            <EducationForm ed={e} />
          </Card>
        ))}
        <Card title="Ajouter une formation" className="border-dashed">
          <EducationForm />
        </Card>
      </div>
    </>
  );
}

function ExperienceForm({ exp }: { exp?: Experience }) {
  return (
    <div>
      <form action={saveExperience} className="grid gap-4 sm:grid-cols-2">
        {exp && <input type="hidden" name="id" value={exp.id} />}
        <Input label="Poste" name="role" required defaultValue={exp?.role} />
        <Input label="Entreprise" name="company" required defaultValue={exp?.company} />
        <Input label="Période" name="period" required defaultValue={exp?.period} placeholder="2026 · 3 mois" />
        <div className="grid grid-cols-[1fr_6rem] gap-4">
          <Input label="Lieu" name="location" defaultValue={exp?.location} />
          <Input label="Ordre" name="order" type="number" defaultValue={exp?.order ?? 0} />
        </div>
        <Textarea label="Réalisations" name="description" rows={4} defaultValue={exp?.description} className="sm:col-span-2" hint="Une réalisation par ligne." />
        <div className="flex justify-end sm:col-span-2">
          <SubmitButton>{exp ? "Enregistrer" : "Ajouter"}</SubmitButton>
        </div>
      </form>
      {exp && (
        <div className="-mt-10 flex">
          <ConfirmButton action={deleteExperience} fields={{ id: exp.id }} message="Supprimer cette expérience ?">Supprimer</ConfirmButton>
        </div>
      )}
    </div>
  );
}

function EducationForm({ ed }: { ed?: Education }) {
  return (
    <div>
      <form action={saveEducation} className="grid gap-4 sm:grid-cols-2">
        {ed && <input type="hidden" name="id" value={ed.id} />}
        <Input label="Diplôme / formation" name="degree" required defaultValue={ed?.degree} />
        <Input label="Établissement" name="school" required defaultValue={ed?.school} />
        <Input label="Période" name="period" required defaultValue={ed?.period} placeholder="2023 – 2026" />
        <div className="grid grid-cols-[1fr_6rem] gap-4">
          <Input label="Détails" name="details" defaultValue={ed?.details} placeholder="Mention Très bien" />
          <Input label="Ordre" name="order" type="number" defaultValue={ed?.order ?? 0} />
        </div>
        <Toggle label="En cours" name="current" defaultChecked={ed?.current} />
        <Toggle label="À venir" name="upcoming" defaultChecked={ed?.upcoming} hint="Formation pas encore commencée." />
        <div className="flex items-end justify-end sm:col-span-2">
          <SubmitButton>{ed ? "Enregistrer" : "Ajouter"}</SubmitButton>
        </div>
      </form>
      {ed && (
        <div className="-mt-10 flex">
          <ConfirmButton action={deleteEducation} fields={{ id: ed.id }} message="Supprimer cette formation ?">Supprimer</ConfirmButton>
        </div>
      )}
    </div>
  );
}
