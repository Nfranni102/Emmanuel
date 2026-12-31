import type { SkillGroup } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { Card, Input, PageHeader, Select, Textarea } from "@/components/admin/ui";
import { ConfirmButton, SubmitButton } from "@/components/admin/buttons";
import { deleteSkillGroup, saveSkillGroup } from "../../actions";

export default async function SkillsAdmin() {
  const groups = await prisma.skillGroup.findMany({ orderBy: { order: "asc" } });
  return (
    <>
      <PageHeader title="Compétences" description="Groupes de compétences affichés dans la section « La stack ». Le statut range chaque groupe dans un chapitre : acquis, en cours d'apprentissage ou à venir." />
      <div className="grid gap-4 md:grid-cols-2">
        {groups.map((g) => (
          <Card key={g.id}>
            <SkillForm group={g} />
          </Card>
        ))}
        <Card title="Nouveau groupe" className="border-dashed">
          <SkillForm />
        </Card>
      </div>
    </>
  );
}

function SkillForm({ group }: { group?: SkillGroup }) {
  return (
    <div>
      <form action={saveSkillGroup} className="grid gap-4">
        {group && <input type="hidden" name="id" value={group.id} />}
        <div className="grid grid-cols-[1fr_6rem] gap-4">
          <Input label="Nom du groupe" name="name" required defaultValue={group?.name} placeholder="Frontend" />
          <Input label="Ordre" name="order" type="number" defaultValue={group?.order ?? 0} />
        </div>
        <Select label="Statut" name="status" defaultValue={group?.status ?? "acquis"}>
          <option value="acquis">Acquis</option>
          <option value="en-cours">En cours d&apos;apprentissage</option>
          <option value="a-venir">À venir</option>
        </Select>
        <Textarea label="Compétences" name="items" required rows={3} defaultValue={group?.items} hint="Séparées par des virgules." />
        <div className="flex justify-end">
          <SubmitButton>{group ? "Enregistrer" : "Ajouter"}</SubmitButton>
        </div>
      </form>
      {group && (
        <div className="-mt-10 flex">
          <ConfirmButton action={deleteSkillGroup} fields={{ id: group.id }} message={`Supprimer le groupe « ${group.name} » ?`}>Supprimer</ConfirmButton>
        </div>
      )}
    </div>
  );
}
