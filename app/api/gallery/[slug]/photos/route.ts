import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { serializeData } from "@/lib/utils";
import { getDriveEmbedUrl, getDriveBrowseUrl } from "@/lib/drive";
import { galleryAccessCookieName, hasGalleryAccess, faceScanCookieName, faceScanToken } from "@/lib/gallery-access";

// Avoid triggering a full Google Drive listing on every browser back/forward
// navigation. Repeated syncs can briefly exhaust the Hostinger app process and
// surface as a 503, while a short cooldown still picks up new uploads.
const gallerySyncTimestamps = new Map<string, number>();

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const album = await db.weddingAlbum.findUnique({ where: { slug } });

    if (!album) {
      return NextResponse.json({ error: "Gallery not found" }, { status: 404 });
    }

    const searchParams = new URL(req.url).searchParams;
    const loadAll = searchParams.get("all") === "1";
    const requestedLimit = Number(searchParams.get("limit") || 60);
    const limit = Number.isFinite(requestedLimit)
      ? Math.min(Math.max(Math.floor(requestedLimit), 1), 100)
      : 60;
    const cursor = searchParams.get("cursor");

    const cookieStore = await cookies();
    const isUnlocked = hasGalleryAccess(
      slug,
      album.pin_code,
      cookieStore.get(galleryAccessCookieName(slug))?.value,
    );

    let mediaCount = await db.albumPhoto.count({ where: { wedding_album_id: album.id } });

    const safeAlbum = {
      id: album.id,
      title: album.title,
      slug: album.slug,
      couple_names: album.couple_names,
      location: album.location,
      cover_image: album.cover_image,
      event_date: album.event_date,
      has_pin: Boolean(album.pin_code),
      pin_code: Boolean(album.pin_code),
      is_public: album.is_public,
      enable_face_ai: album.enable_face_ai,
      allow_downloads: album.allow_downloads,
      // AI guest albums never expose the raw Drive folder or a Drive iframe.
      // Guests receive only same-origin media after the selfie flow.
      guest_google_drive_folder_id: album.enable_face_ai ? null : album.guest_google_drive_folder_id,
      guest_drive_embed_url: album.enable_face_ai ? null : getDriveEmbedUrl(album.guest_google_drive_folder_id),
      guest_drive_browse_url: album.enable_face_ai ? null : getDriveBrowseUrl(album.guest_google_drive_folder_id),
      master_drive_embed_url: isUnlocked ? getDriveEmbedUrl(album.google_drive_folder_id) : null,
      master_drive_browse_url: isUnlocked ? getDriveBrowseUrl(album.google_drive_folder_id) : null,
      media_counts: {
        total: mediaCount,
        photos: 0,
        videos: 0,
      },
    };

    // Keep Drive-backed albums current. Existing rows are de-duplicated by
    // URL, so this is safe when guests revisit the page after new uploads.
    const syncKey = String(album.id);
    const lastSyncAt = gallerySyncTimestamps.get(syncKey) || 0;
    // Drive listing is expensive and previously blocked the first gallery
    // paint for 10+ seconds after a process restart. Existing albums are kept
    // current by the admin sync/index action; guest requests explicitly opt
    // into a refresh with ?sync=1. Empty albums still bootstrap automatically.
    const shouldSync = mediaCount === 0 || searchParams.get("sync") === "1";
    if (album.guest_google_drive_folder_id && shouldSync) {
      try {
        const { syncAlbumFromGoogleDrive } = await import("@/lib/drive-sync");
        const syncRes = await syncAlbumFromGoogleDrive(album.id, album.guest_google_drive_folder_id);
        gallerySyncTimestamps.set(syncKey, Date.now());
        if (syncRes.added > 0 || mediaCount === 0) {
          mediaCount = await db.albumPhoto.count({ where: { wedding_album_id: album.id } });
        }
      } catch (syncErr) {
        console.warn("Gallery photos Drive auto-sync warning:", syncErr);
      }
    }

    const [photoCount, videoCount] = await Promise.all([
      db.albumPhoto.count({ where: { wedding_album_id: album.id, is_video: false } }),
      db.albumPhoto.count({ where: { wedding_album_id: album.id, is_video: true } }),
    ]);
    safeAlbum.media_counts = { total: mediaCount, photos: photoCount, videos: videoCount };

    let cursorWhere: Record<string, unknown> = {};
    if (cursor && !loadAll) {
      try {
        const cursorPhoto = await db.albumPhoto.findFirst({
          where: { id: BigInt(cursor), wedding_album_id: album.id },
          select: { id: true, created_at: true },
        });
        if (cursorPhoto) {
          cursorWhere = cursorPhoto.created_at
            ? {
                OR: [
                  { created_at: { lt: cursorPhoto.created_at } },
                  { created_at: cursorPhoto.created_at, id: { lt: cursorPhoto.id } },
                ],
              }
            : { id: { lt: cursorPhoto.id } };
        }
      } catch {
        return NextResponse.json({ error: "Invalid gallery cursor" }, { status: 400 });
      }
    }

    const pagePhotos = await db.albumPhoto.findMany({
      where: { wedding_album_id: album.id, ...cursorWhere },
      orderBy: [{ created_at: "desc" }, { id: "desc" }],
      ...(loadAll ? {} : { take: limit + 1 }),
    });
    const hasMore = !loadAll && pagePhotos.length > limit;
    const photos = loadAll ? pagePhotos : pagePhotos.slice(0, limit);
    const nextCursor = hasMore && photos.length ? String(photos[photos.length - 1].id) : null;

    const responsePhotos = album.enable_face_ai && !isUnlocked
      ? photos.map((photo) => ({
          ...photo,
          // Keep biometric vectors on the server. The browser needs only an
          // indexed flag and the photo id for the protected match endpoint.
          face_descriptors: undefined,
          face_indexed: Array.isArray(photo.face_descriptors) && photo.face_descriptors.length > 0,
          // Keep Drive URLs server-side while allowing the browser AI to read
          // thumbnails through our same-origin proxy (avoids CORS failures).
          photo_url: `/api/gallery/${encodeURIComponent(slug)}/media?photoId=${photo.id}`,
          thumbnail_url: `/api/gallery/${encodeURIComponent(slug)}/media?photoId=${photo.id}`,
        }))
      : photos;

    const response = NextResponse.json({
      album: serializeData(safeAlbum),
      photos: serializeData(responsePhotos),
      isUnlocked,
      pagination: {
        limit: loadAll ? mediaCount : limit,
        nextCursor,
        hasMore,
        total: mediaCount,
        photos: photoCount,
        videos: videoCount,
      },
    }, {
      headers: {
        "Cache-Control": "private, no-store, max-age=0",
      },
    });
    if (album.enable_face_ai && !isUnlocked) {
      const expiresAt = Date.now() + 10 * 60 * 1000;
      response.cookies.set({
        name: faceScanCookieName(slug),
        value: faceScanToken(slug, expiresAt),
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 10 * 60,
        path: `/api/gallery/${slug}`,
      });
    }
    return response;
  } catch (error) {
    console.error("Gallery Photos API Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
