import React from "react";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import GalleryClient from "./GalleryClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateStaticParams() {
  try {
    const albums = await db.weddingAlbum.findMany({
      select: { slug: true },
    });
    return albums.map((a) => ({ slug: a.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const album = await db.weddingAlbum.findUnique({
      where: { slug },
      select: { title: true, couple_names: true, location: true },
    });

    if (!album) {
      return {
        title: "Wedding Gallery | Pan Eventz Weddings",
      };
    }

    return {
      title: `${album.title} | Luxury Wedding Gallery | Pan Eventz Weddings`,
      description: `View the luxury wedding heirloom collection for ${album.couple_names || album.title} in ${album.location || "India"}.`,
      alternates: {
        canonical: `https://paneventz.in/gallery/${slug}`,
      },
      openGraph: {
        title: `${album.title} | Luxury Wedding Gallery | Pan Eventz Weddings`,
        description: `View the luxury wedding heirloom collection for ${album.couple_names || album.title} in ${album.location || "India"}.`,
        url: `https://paneventz.in/gallery/${slug}`,
      },
    };
  } catch {
    return {
      title: "Wedding Gallery | Pan Eventz Weddings",
      alternates: {
        canonical: `https://paneventz.in/gallery/${slug}`,
      },
    };
  }
}

export default async function GalleryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <GalleryClient initialSlug={slug} />;
}
