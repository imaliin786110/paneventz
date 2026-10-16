import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { faceScanCookieName, hasFaceScanAccess } from "@/lib/gallery-access";

export const dynamic = "force-dynamic";

const threshold = 0.44;

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const token = (await cookies()).get(faceScanCookieName(slug))?.value;
    if (!hasFaceScanAccess(slug, token)) {
      return NextResponse.json({ error: "Face scan session expired." }, { status: 403 });
    }

    const body = await req.json();
    const descriptor = Array.isArray(body?.descriptor)
      ? body.descriptor.filter((value: unknown): value is number => typeof value === "number" && Number.isFinite(value))
      : [];
    if (descriptor.length !== 128) {
      return NextResponse.json({ error: "Invalid face descriptor." }, { status: 422 });
    }

    const album = await db.weddingAlbum.findUnique({
      where: { slug },
      select: { id: true, enable_face_ai: true },
    });
    if (!album || !album.enable_face_ai) return NextResponse.json({ error: "Face matching is unavailable." }, { status: 404 });

    const photos = await db.albumPhoto.findMany({
      where: { wedding_album_id: album.id, is_video: false },
      select: { id: true, face_descriptors: true },
    });
    const matchedPhotoIds = photos.filter((photo) => {
      const stored = Array.isArray(photo.face_descriptors) ? photo.face_descriptors : [];
      return stored.some((candidate) => {
        if (!Array.isArray(candidate) || candidate.length !== 128) return false;
        let sum = 0;
        for (let i = 0; i < 128; i += 1) {
          const delta = descriptor[i] - Number(candidate[i]);
          sum += delta * delta;
        }
        return Math.sqrt(sum) <= threshold;
      });
    }).map((photo) => String(photo.id));

    return NextResponse.json({ success: true, photoIds: matchedPhotoIds }, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch {
    return NextResponse.json({ error: "Face matching failed." }, { status: 500 });
  }
}
