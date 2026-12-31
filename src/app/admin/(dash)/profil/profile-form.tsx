"use client";
import type { Profile } from "@prisma/client";
import { saveProfile } from "../../actions";
import { useFormAction } from "@/components/admin/use-form-action";
import { Card, Input, Textarea, Toggle, btn } from "@/components/admin/ui";
import { MediaPicker } from "@/components/admin/media-picker";
import { FormMessage } from "@/components/admin/form-message";

export function ProfileForm({ profile: p }: { profile: Profile | null }) {
  const { state, onSubmit, pending } = useFormAction(saveProfile);

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Photo" className="lg:col-span-1">
          <MediaPicker name="photoId" label="Portrait" defaultId={p?.photoId} aspect="aspect-[4/5]" hint="Format portrait conseillé." />
        </Card>
        <Card title="Identité" className="lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Nom complet" name="fullName" defaultValue={p?.fullName} required className="sm:col-span-2" hint="Le dernier mot s'affiche en italique orange dans l'en-tête." />
            <Input label="Prénom d'usage" name="shortName" defaultValue={p?.shortName} required />
            <Input label="Titre" name="title" defaultValue={p?.title} required />
            <Textarea label="Accroche (en-tête)" name="tagline" defaultValue={p?.tagline} rows={2} className="sm:col-span-2" />
          </div>
        </Card>
      </div>

      <Card title="Présentation">
        <div className="grid gap-4">
          <Textarea label="Citation de profil" name="bio" defaultValue={p?.bio} rows={3} hint="Affichée en grand dans la section Profil." />
          <Textarea label="À propos (paragraphes)" name="about" defaultValue={p?.about} rows={6} hint="Séparez les paragraphes par une ligne vide." />
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Coordonnées">
          <div className="grid gap-4">
            <Input label="E-mail" name="email" type="email" defaultValue={p?.email} required />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Téléphone" name="phone" defaultValue={p?.phone} />
              <Input label="Téléphone 2" name="phone2" defaultValue={p?.phone2} />
            </div>
            <Input label="Localisation" name="location" defaultValue={p?.location} />
          </div>
        </Card>
        <Card title="Liens">
          <div className="grid gap-4">
            <Input label="GitHub" name="github" type="url" defaultValue={p?.github} placeholder="https://github.com/…" />
            <Input label="LinkedIn" name="linkedin" type="url" defaultValue={p?.linkedin} placeholder="https://linkedin.com/in/…" />
            <Input label="Site web / autre" name="website" type="url" defaultValue={p?.website} placeholder="https://…" />
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Disponibilité & CV">
          <div className="grid gap-4">
            <Toggle label="Afficher « Disponible »" name="available" defaultChecked={p?.available ?? true} hint="Badge vert animé dans l'en-tête du site." />
            <Input label="Texte de disponibilité" name="availabilityText" defaultValue={p?.availabilityText} />
            <MediaPicker name="cvId" label="CV (PDF)" defaultId={p?.cvId} accept="application/pdf" kind="file" hint="Active le bouton « Télécharger mon CV »." />
          </div>
        </Card>
        <Card title="Détails">
          <div className="grid gap-4">
            <Textarea label="Chiffres clés" name="stats" defaultValue={p?.stats} rows={3} hint="Une ligne par chiffre : valeur|libellé (3 maximum)." />
            <Textarea label="Langues" name="languages" defaultValue={p?.languages} rows={2} hint="Une ligne par langue : Langue|Niveau" />
            <Input label="Loisirs" name="hobbies" defaultValue={p?.hobbies} hint="Séparés par des virgules." />
          </div>
        </Card>
      </div>

      <Card title="Bandeau défilant">
        <Textarea label="Technologies" name="marquee" defaultValue={p?.marquee} rows={2} hint="Séparées par des virgules. Défilent sous l'en-tête." />
      </Card>

      <Card title="Assistante IA « Epiphanie »" description="Elle répond aux visiteurs à partir de votre profil, de vos projets, de votre parcours et de vos compétences publiés.">
        <div className="grid gap-4">
          <Toggle label="Afficher le Labo GitHub" name="githubLab" defaultChecked={p?.githubLab ?? true} hint="Section « Labo » : vos dépôts GitHub publics, classés automatiquement en exercices (checkpoint, atelier, correction…) et projets. Utilise le lien GitHub ci-dessus, mis à jour toutes les heures." />
          <Textarea label="Dépôts GitHub à masquer" name="githubExclude" defaultValue={p?.githubExclude} rows={3} maxLength={2000} hint="Un nom de dépôt par ligne (ex. : MonPortfolio). Astuce : ajoutez le sujet « projet » ou « exercice » à un dépôt sur GitHub pour forcer son classement." />
          <Toggle label="Afficher Epiphanie sur le site" name="assistantEnabled" defaultChecked={p?.assistantEnabled ?? true} hint="Bulle de discussion en bas à droite. Nécessite une clé d'IA sur le serveur : GEMINI_API_KEY (gratuite) ou ANTHROPIC_API_KEY." />
          <Textarea label="Informations en plus pour Epiphanie" name="assistantNotes" defaultValue={p?.assistantNotes} rows={5} maxLength={4000} hint="Tarifs, disponibilités, mode de travail, sujets à éviter… Tout ce qu'elle doit savoir et qui n'est pas ailleurs sur le site. Visible par l'IA uniquement, mais elle peut le répéter aux visiteurs." />
        </div>
      </Card>

      <div className="sticky bottom-4 z-10 flex items-center justify-end gap-4 rounded-2xl border border-rule bg-card/95 p-3 backdrop-blur">
        <FormMessage state={state} />
        <button type="submit" disabled={pending} className={btn.primary}>{pending ? "Enregistrement…" : "Enregistrer le profil"}</button>
      </div>
    </form>
  );
}
