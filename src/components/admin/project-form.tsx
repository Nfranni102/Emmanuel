"use client";
import Link from "next/link";
import { useState } from "react";
import type { Project } from "@prisma/client";
import { saveProject } from "@/app/admin/actions";
import { slugify } from "@/lib/utils";
import { Card, Input, Textarea, Toggle, btn } from "./ui";
import { MediaPicker } from "./media-picker";
import { GalleryPicker } from "./gallery-picker";
import { FormMessage } from "./form-message";
import { useFormAction } from "./use-form-action";

export function ProjectForm({ project, gallery = [], saved }: { project?: Project | null; gallery?: string[]; saved?: boolean }) {
  const { state, onSubmit, pending } = useFormAction(saveProject);
  const [title, setTitle] = useState(project?.title ?? "");
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!project);
  const shownState = state ?? (saved ? { ok: true, message: "Projet enregistré." } : null);

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {project && <input type="hidden" name="id" value={project.id} />}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Informations" className="lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Titre"
              name="title"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!slugTouched) setSlug(slugify(e.target.value));
              }}
              className="sm:col-span-2"
            />
            <Input
              label="Adresse (slug)"
              name="slug"
              value={slug}
              onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); }}
              hint={`/projets/${slugify(slug || title) || "…"}`}
            />
            <Input label="Année" name="year" required defaultValue={project?.year ?? String(new Date().getFullYear())} />
            <Input label="Contexte" name="context" defaultValue={project?.context} placeholder="Projet de fin de cycle · Entreprise" />
            <Input label="Votre rôle" name="role" defaultValue={project?.role} placeholder="Développeur fullstack" />
            <Textarea label="Résumé" name="summary" required rows={3} defaultValue={project?.summary} className="sm:col-span-2" hint="Une ou deux phrases, affichées sur la carte du projet." />
            <Input label="Technologies" name="techs" defaultValue={project?.techs} className="sm:col-span-2" placeholder="Next.js, NestJS, Prisma" hint="Séparées par des virgules. Servent aussi de filtres sur le site." />
          </div>
        </Card>

        <div className="space-y-6">
          <Card title="Couverture">
            <MediaPicker name="coverId" label="Image principale" defaultId={project?.coverId} hint="Format paysage 16:10 conseillé." />
          </Card>
          <Card title="Publication">
            <div className="grid gap-3">
              <Toggle label="Publié" name="published" defaultChecked={project?.published ?? true} hint="Visible sur le site." />
              <Toggle label="À la une" name="featured" defaultChecked={project?.featured ?? false} hint="Affiché en premier, en grand format." />
              <Input label="Ordre d'affichage" name="order" type="number" defaultValue={project?.order ?? 0} hint="Plus petit = plus haut." />
            </div>
          </Card>
        </div>
      </div>

      <Card title="Liens">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Dépôt GitHub" name="githubUrl" type="url" defaultValue={project?.githubUrl} placeholder="https://github.com/…" />
          <Input label="Site en ligne / démo" name="liveUrl" type="url" defaultValue={project?.liveUrl} placeholder="https://…" />
        </div>
      </Card>

      <Card title="Étude de cas" description="Texte de la page du projet. « ## » pour un intertitre, « - » pour une liste, une ligne vide entre les paragraphes.">
        <Textarea label="Description détaillée" name="description" rows={14} defaultValue={project?.description} className="font-mono" />
      </Card>

      <Card title="Galerie">
        <GalleryPicker name="gallery" defaultIds={gallery} />
      </Card>

      <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-end gap-3 rounded-2xl border border-rule bg-card/95 p-3 backdrop-blur">
        <FormMessage state={shownState} />
        <Link href="/admin/projets" className={btn.ghost}>Retour</Link>
        {project?.published && (
          <Link href={`/projets/${project.slug}`} target="_blank" className={btn.ghost}>Voir ↗</Link>
        )}
        <button type="submit" disabled={pending} className={btn.primary}>{pending ? "Enregistrement…" : project ? "Enregistrer" : "Créer le projet"}</button>
      </div>
    </form>
  );
}
