import LocationPageView, { getLocationMetadata } from "@/components/LocationPageView";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// Service areas covered end-to-end, from Colaba (South Mumbai) through the
// Central/Harbour suburbs to Mumbra (Thane) — the full corridor Ali covers.
const MUMBAI_SERVICE_AREAS = [
  "Colaba",
  "Churchgate",
  "Fort",
  "Marine Lines",
  "Byculla",
  "Parel",
  "Dadar",
  "Matunga",
  "Bandra",
  "Andheri",
  "Sion",
  "Kurla",
  "Ghatkopar",
  "Vikhroli",
  "Kanjurmarg",
  "Bhandup",
  "Mulund",
  "Thane",
  "Kalwa",
  "Mumbra",
];

export async function generateMetadata(): Promise<Metadata> {
  // Keyword-optimized for "wedding photographer in Mumbai" / "wedding
  // photographer Alibaug" search intent (researched Dec 2026).
  return getLocationMetadata("mumbai", {
    title: "Luxury Wedding Photographer in Mumbai & Alibaug",
    description:
      "Candid, cinematic wedding photography across Mumbai, from Colaba to Mumbra, & Alibaug by Paneventz. Luxury coverage at Taj Mahal Palace, JW Marriott & St Regis.",
  });
}

export default function Page() {
  return (
    <LocationPageView
      slug="mumbai"
      extraIntro={`<p>Searching for a <strong>candid wedding photographer in Mumbai</strong>? Paneventz is a Mumbai-based luxury wedding photography and cinematography studio covering sea-facing hotel weddings in the city as well as destination celebrations an hour away in Alibaug. As a Mumbai wedding photographer, we regularly shoot at The Taj Mahal Palace, JW Marriott Sahar, The St. Regis, Taj Lands End, and Sofitel BKC, and we're equally comfortable as a <strong>destination wedding photographer</strong> for beach weddings on the Alibaug coastline. Our coverage isn't limited to one neighbourhood — we shoot weddings right across Mumbai, from <strong>Colaba in South Mumbai all the way to Mumbra</strong>, including every locality along the way.</p>`}
      serviceAreas={MUMBAI_SERVICE_AREAS}
    />
  );
}
