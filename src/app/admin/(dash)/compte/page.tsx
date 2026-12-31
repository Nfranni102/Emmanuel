import { PageHeader } from "@/components/admin/ui";
import { PasswordForm } from "./password-form";

export default function AccountPage() {
  return (
    <>
      <PageHeader title="Sécurité" description="Changez le mot de passe de l'espace admin. Pensez à le faire après la première connexion." />
      <PasswordForm />
    </>
  );
}
