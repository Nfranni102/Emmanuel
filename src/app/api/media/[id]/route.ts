import { prisma } from "@/lib/prisma";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const media = await prisma.media.findUnique({ where: { id } });
  if (!media) return new Response("Introuvable", { status: 404 });

  const download = new URL(req.url).searchParams.has("download");
  const safeName = media.filename.replace(/[^\w.\- ]+/g, "_");
  // Envoi par morceaux de 1 Mo : les gros PDF passent aussi sur Vercel (réponses limitées à 4,5 Mo d'un bloc).
  const bytes = new Uint8Array(media.data);
  const CHUNK = 1024 * 1024;
  let offset = 0;
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (offset >= bytes.length) {
        controller.close();
        return;
      }
      controller.enqueue(bytes.subarray(offset, offset + CHUNK));
      offset += CHUNK;
    },
  });
  return new Response(body, {
    headers: {
      "Content-Type": media.mimeType,
      "Content-Length": String(media.size),
      // Un identifiant = un contenu figé : on peut mettre en cache indéfiniment.
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${safeName}"`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
