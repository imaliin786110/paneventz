import LocationPageView, { getLocationMetadata } from "@/components/LocationPageView";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  // Keyword-optimized for "wedding photographer in Mumbai" / "wedding
  // photographer Alibaug" search intent (researched Dec 2026).
  return getLocationMetadata("mumbai", {
    title: "Luxury Wedding Photographer in Mumbai & Alibaug",
    description:
      "Candid, cinematic wedding photography in Mumbai & Alibaug by Paneventz. Luxury coverage for sea-facing weddings at Taj Mahal Palace, JW Marriott & St Regis.",
  });
}

export default function Page() {
  return (
    <LocationPageView
      slug="mumbai"
      extraIntro={`<p>Searching for a <strong>candid wedding photographer in Mumbai</strong>? Paneventz is a Mumbai-based luxury wedding photography and cinematography studio covering sea-facing hotel weddings in the city as well as destination celebrations an hour away in Alibaug. As a Mumbai wedding photographer, we regularly shoot at The Taj Mahal Palace, JW Marriott Sahar, The St. Regis, Taj Lands End, and Sofitel BKC, and we're equally comfortable as a <strong>destination wedding photographer</strong> for beach weddings on the Alibaug coastline.</p>`}
    />
  );
}
