import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/ui";
import { ProfileForm } from "./profile-form";

export default async function ProfilePage() {
  const profile = await prisma.profile.findUnique({ where: { id: 1 } });
  return (
    <>
      <PageHeader title="Profil & liens" description="Identité, textes de présentation, photo, CV, coordonnées et réseaux." />
      <ProfileForm profile={profile} />
    </>
  );
}
