import { prisma } from "@/lib/prisma";
import { Badge, Card, PageHeader } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/buttons";
import { CertificateForm } from "@/components/admin/certificate-form";
import { deleteCertificate } from "../../actions";

export default async function CertificatesAdmin() {
  const certificates = await prisma.certificate.findMany({ orderBy: [{ order: "asc" }, { createdAt: "desc" }] });

  return (
    <>
      <PageHeader
        title="Certificats"
        description="Certificats, attestations et certifications, affichés dans la section « Certifications » du site (masquée tant qu'aucun certificat n'est publié)."
      />

      <div className="space-y-4">
        <Card title="Ajouter un certificat" className="border-dashed">
          <CertificateForm />
        </Card>

        {certificates.map((c) => (
          <Card
            key={c.id}
            title={c.title}
            description={[c.issuer, c.date].filter(Boolean).join(" · ")}
            actions={
              <div className="flex items-center gap-3">
                {!c.published && <Badge>Masqué</Badge>}
                <ConfirmButton action={deleteCertificate} fields={{ id: c.id }} message={`Supprimer le certificat « ${c.title} » ?`}>
                  Supprimer
                </ConfirmButton>
              </div>
            }
          >
            <CertificateForm cert={c} />
          </Card>
        ))}
      </div>
    </>
  );
}
