import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { serializeData } from "@/lib/utils";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import EnquiryForm from "@/components/EnquiryForm";
import Link from "next/link";
import { MapPin, Sparkles } from "lucide-react";

export async function getLocationMetadata(
  slug: string,
  seoOverride?: { title?: string; description?: string }
): Promise<Metadata> {
  const loc = await db.location.findFirst({ where: { slug } });
  if (!loc) {
    return {
      title: seoOverride?.title || "Luxury Wedding Photography & Films",
      description: seoOverride?.description,
    };
  }

  const title = seoOverride?.title || loc.headline || `Luxury Wedding Photographer in ${loc.name}`;
  const description =
    seoOverride?.description ||
    loc.intro ||
    `Award-winning luxury wedding photography and cinematic films in ${loc.name}, capturing timeless love stories.`;
  const canonicalUrl = `https://paneventz.in/wedding-photographer-${slug}`;
  const imageUrl = loc.hero_image || "https://paneventz.in/images/hero.webp";

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function LocationPageView({
  slug,
  extraIntro,
  serviceAreas,
}: {
  slug: string;
  extraIntro?: string;
  serviceAreas?: string[];
}) {
  const [setting, dbLoc] = await Promise.all([
    db.websiteSetting.findFirst().then(serializeData),
    db.location.findFirst({ where: { slug } }).then(serializeData),
  ]);

  const loc: any = dbLoc || {
    name: slug.charAt(0).toUpperCase() + slug.slice(1),
    state: "India",
    headline: `Luxury Wedding Photography & Films in ${slug.charAt(0).toUpperCase() + slug.slice(1)}`,
    intro: `Documenting unforgettable luxury weddings and royal celebrations across ${slug.charAt(0).toUpperCase() + slug.slice(1)} with bespoke cinematography and timeless portraits.`,
    hero_image: "https://paneventz.in/images/hero.webp",
    content: null,
    popular_venues: [
      { name: "Iconic Heritage Palaces & Luxury Resorts", description: "Bespoke destination coverage for royal ceremonies and grand receptions." },
      { name: "Grand Ballrooms & Waterfront Pavilions", description: "Cinematic lighting and fine-art editorial documentation." }
    ],
    faqs: [
      { question: `Do you travel to ${slug.charAt(0).toUpperCase() + slug.slice(1)} for wedding assignments?`, answer: `Yes, Paneventz regularly covers luxury destination weddings across ${slug.charAt(0).toUpperCase() + slug.slice(1)}, Pan-India, and internationally.` },
      { question: "How early should we book our wedding dates?", answer: "We recommend reserving your dates 6 to 12 months in advance as we accept a limited number of commissions per season to ensure bespoke attention." }
    ]
  };

  const venues = Array.isArray(loc.popular_venues) ? loc.popular_venues : [];
  const rawFaqs = Array.isArray(loc.faqs) ? loc.faqs : [];
  const normalizedFaqs = rawFaqs
    .map((f: any) => ({
      question: String(f?.question ?? f?.q ?? "").trim(),
      answer: String(f?.answer ?? f?.a ?? "").trim(),
    }))
    .filter((f) => f.question && f.answer);
  const faqs = normalizedFaqs.length > 0 ? normalizedFaqs : fallbackLocation.faqs;

  const editorialContent =
    loc.content ||
    `${extraIntro || ""}<p>Planning a wedding in ${loc.name} means working with a team that understands the rhythm of the city as well as its most photogenic corners. Paneventz sends an experienced photography and cinematography team to ${loc.name} for every destination assignment, covering everything from the mehendi and sangeet to the final reception send-off. We travel with our own lighting, drone, and backup equipment, so coverage never depends on last-minute local rentals.</p>
    <p>Every ${loc.name} wedding is documented in two parallel formats: a candid, documentary-style photo story and a cinematic film with original sound design. We work closely with your planner and venue team ahead of the dates to map out the day's schedule, key rituals, and best light windows, so nothing important is missed and the final gallery and film feel considered rather than rushed.</p>
    <p>Packages for ${loc.name} weddings include pre-wedding consultation, full-day or multi-day coverage, a curated online gallery delivered within days, and a final high-resolution archive with cinematic highlights. Travel, stay, and local logistics for the team are built into every destination quote, so there are no surprise costs closer to your date.</p>`;

  const locationServiceSchema = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "name": `Paneventz Luxury Wedding Photography - ${loc.name}`,
    "url": `https://paneventz.in/wedding-photographer-${slug}`,
    "image": loc.hero_image || "https://paneventz.in/images/hero.webp",
    "description": loc.intro || `Luxury wedding photography & cinematic films in ${loc.name}`,
    "areaServed":
      serviceAreas && serviceAreas.length > 0
        ? serviceAreas.map((area) => ({ "@type": "Place", "name": area }))
        : { "@type": "City", "name": loc.name },
    "provider": {
      "@type": "Organization",
      "name": "Paneventz",
      "url": "https://paneventz.in",
    },
  };

  const breadcrumbsSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://paneventz.in",
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": `${loc.name} Wedding Photography`,
        "item": `https://paneventz.in/wedding-photographer-${slug}`,
      },
    ],
  };

  const locationFaqSchema = faqs.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map((f: any) => ({
      "@type": "Question",
      "name": f.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": f.answer,
      },
    })),
  } : null;

  return (
    <main className="min-h-screen bg-[#0c0c0d] text-[#d6d6d8]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(locationServiceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsSchema) }}
      />
      {locationFaqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(locationFaqSchema) }}
        />
      )}
      <Navbar studioName={setting?.studio_name || "Paneventz"} />

      {/* Hero Section */}
      <section className="relative min-h-[70vh] flex items-center justify-center text-center px-6 pt-32 pb-20 overflow-hidden">
        <div
          className="absolute inset-0 z-0 bg-cover bg-center"
          style={{
            backgroundImage: `linear-gradient(rgba(12,12,13,0.6), rgba(12,12,13,0.9)), url('${
              loc.hero_image || "https://paneventz.in/images/hero.webp"
            }')`,
          }}
        />

        <div className="relative z-10 max-w-4xl mx-auto">
          <span className="text-xs uppercase tracking-[0.3em] text-[#c4a472] mb-4 inline-flex items-center gap-1.5 font-light">
            <MapPin size={14} /> {loc.name}, {loc.state || "India"}
          </span>
          <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl text-[#f5f5f7] font-light leading-tight mb-6">
            {loc.headline || `Luxury Wedding Photography & Films in ${loc.name}`}
          </h1>
          <p className="text-sm sm:text-base text-[#d6d6d8]/90 font-light leading-relaxed max-w-2xl mx-auto mb-8">
            {loc.intro ||
              `Documenting unforgettable royal weddings and destination love stories across ${loc.name}.`}
          </p>
          <Link
            href="#enquire"
            className="inline-block px-8 py-4 rounded-full text-xs uppercase tracking-widest bg-gradient-to-r from-[#c4a472] to-[#b45309] text-[#0c0c0d] font-bold shadow-xl"
          >
            Inquire {loc.name} Dates
          </Link>
        </div>
      </section>

      {/* Editorial Content */}
      <section className="py-20 px-6 lg:px-12 max-w-4xl mx-auto">
        <div
          className="prose prose-invert prose-amber max-w-none text-base font-light leading-relaxed space-y-6 text-[#d6d6d8]/90"
          dangerouslySetInnerHTML={{ __html: editorialContent }}
        />
      </section>

      {/* Popular Venues */}
      {venues.length > 0 && (
        <section className="py-20 px-6 lg:px-12 bg-[#09090b] border-y border-white/5">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <span className="text-xs uppercase tracking-[0.3em] text-[#c4a472] mb-3 block font-light">
                ICONIC LOCATIONS
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl text-[#f5f5f7] font-light">
                Popular Wedding Venues in {loc.name}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {venues.map((venue: any, idx: number) => (
                <div
                  key={idx}
                  className="bg-[#121214] border border-white/5 rounded-2xl p-6 flex items-start gap-3"
                >
                  <Sparkles size={18} className="text-[#c4a472] shrink-0 mt-1" />
                  <div>
                    <h3 className="font-serif text-xl text-[#f5f5f7] font-normal mb-1">
                      {typeof venue === "string" ? venue : venue.name}
                    </h3>
                    {venue.description && (
                      <p className="text-xs text-[#a1a1aa] font-light">{venue.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Service Areas */}
      {serviceAreas && serviceAreas.length > 0 && (
        <section className="py-20 px-6 lg:px-12 bg-[#0c0c0d]">
          <div className="max-w-5xl mx-auto text-center">
            <span className="text-xs uppercase tracking-[0.3em] text-[#c4a472] mb-3 block font-light">
              COVERAGE ACROSS {loc.name.toUpperCase()}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#f5f5f7] font-light mb-6">
              Wedding Photography Across Every {loc.name} Locality
            </h2>
            <p className="text-sm text-[#a1a1aa] font-light max-w-2xl mx-auto mb-10 leading-relaxed">
              Paneventz covers weddings right across {loc.name}, from South {loc.name} to the Central
              and Harbour suburbs and on to Thane — including every neighbourhood in between.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {serviceAreas.map((area) => (
                <span
                  key={area}
                  className="px-4 py-2 rounded-full text-xs text-[#d6d6d8]/90 bg-[#121214] border border-white/10"
                >
                  Wedding Photographer in {area}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Localized FAQs */}
      {faqs.length > 0 && (
        <section className="py-20 px-6 lg:px-12 bg-[#0c0c0d]">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <span className="text-xs uppercase tracking-[0.3em] text-[#c4a472] mb-3 block font-light">
                DESTINATION PLANNING
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#f5f5f7] font-light">
                Frequently Asked Questions about Weddings in {loc.name}
              </h2>
            </div>
            <div className="space-y-4">
              {faqs.map((faq: any, idx: number) => (
                <div key={idx} className="bg-[#121214] border border-white/5 rounded-2xl p-6">
                  <h3 className="font-serif text-xl text-[#f5f5f7] font-light mb-2">
                    {faq.question}
                  </h3>
                  <p className="text-xs text-[#a1a1aa] font-light leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <EnquiryForm />
      <Footer setting={setting} />
    </main>
  );
}
