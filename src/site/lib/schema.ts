import { useEffect } from "react";
import { brand } from "@site/config/brand";
import { business, pricing, services } from "@site/content/site";
import type { Post } from "@site/integrations/content-types";
import { prerendered } from "./prerendered";

/**
 * schema.org structured data (JSON-LD). Only facts present in src/content/site.ts:
 * no invented ratings, reviews, opening hours or addresses.
 */
const ORG_ID = `${brand.siteUrl}/#organization`;

export const organizationLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": ORG_ID,
  name: business.name,
  alternateName: "MekWeb",
  url: brand.siteUrl,
  logo: `${brand.siteUrl}${brand.logo.original}`,
  image: `${brand.siteUrl}/og-image.png`,
  description:
    "Agence web à Rabat : création de sites internet, sites vitrines, e-commerce, applications web sur mesure, CRM, automatisation IA et référencement SEO au Maroc.",
  email: business.email,
  telephone: business.phones[0].tel,
  founder: { "@type": "Person", name: business.founder },
  address: { "@type": "PostalAddress", addressLocality: business.city, addressRegion: "Rabat-Salé-Kénitra", addressCountry: "MA" },
  areaServed: [{ "@type": "Country", name: "Maroc" }, { "@type": "Place", name: "International" }],
  knowsLanguage: ["fr", "ar"],
  priceRange: "2300 MAD - 5000 MAD",
  sameAs: [business.instagram.url],
  contactPoint: [
    { "@type": "ContactPoint", contactType: "customer service", telephone: business.phones[0].tel, email: business.email, areaServed: "MA", availableLanguage: ["French"] },
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Services web",
    itemListElement: services.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.title, description: s.description, url: `${brand.siteUrl}/services#${s.id}` },
    })),
  },
};

export const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${brand.siteUrl}/#website`,
  url: brand.siteUrl,
  name: business.name,
  inLanguage: "fr-MA",
  publisher: { "@id": ORG_ID },
};

export function faqLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function breadcrumbLd(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Accueil", path: "/" }, ...trail].map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: brand.siteUrl + t.path })),
  };
}

export const articleLd = (p: Post) => ({
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: p.title,
  description: p.excerpt || undefined,
  image: p.cover ? (p.cover.startsWith("/") ? brand.siteUrl + p.cover : p.cover) : `${brand.siteUrl}/og-image.png`,
  datePublished: p.published_at,
  dateModified: p.updated_at > p.published_at ? p.updated_at : p.published_at,
  inLanguage: "fr",
  mainEntityOfPage: `${brand.siteUrl}/blog/${p.slug}`,
  author: { "@id": ORG_ID },
  publisher: { "@id": ORG_ID },
});

export const servicesLd = services.map((s) => ({
  "@context": "https://schema.org",
  "@type": "Service",
  name: s.title,
  serviceType: s.title,
  description: s.description,
  provider: { "@id": ORG_ID },
  areaServed: [{ "@type": "Country", name: "Maroc" }, { "@type": "Place", name: "International" }],
  url: `${brand.siteUrl}/services#${s.id}`,
}));

const digits = (price: string) => price.replace(/\D/g, "");
const svcTitle = (id: string) => services.find((s) => s.id === id)?.title ?? id;

export const pricingLd = {
  "@context": "https://schema.org",
  "@type": "OfferCatalog",
  name: "Tarifs MekWeb Agency",
  itemListElement: [
    ...pricing.websites.map((o) => ({ name: o.name, description: o.summary, price: o.price, from: false, monthly: false })),
    ...[...pricing.projects, ...pricing.monthly].map((r) => ({ name: svcTitle(r.service), description: r.detail, price: r.price, from: !!r.prefix, monthly: !!r.unit })),
  ]
    .filter((o) => /\d/.test(o.price))
    .map((o) => ({
      "@type": "Offer",
      name: o.name,
      description: o.description,
      price: digits(o.price),
      priceCurrency: "MAD",
      priceSpecification: o.monthly
        ? { "@type": "UnitPriceSpecification", price: digits(o.price), priceCurrency: "MAD", unitCode: "MON" }
        : o.from
          ? { "@type": "PriceSpecification", minPrice: digits(o.price), priceCurrency: "MAD" }
          : undefined,
      seller: { "@id": ORG_ID },
    })),
};

/** Injects one or more JSON-LD blocks for the current page (removed on unmount). */
export function useJsonLd(id: string, data: object | object[]) {
  const json = JSON.stringify(data);
  if (import.meta.env.SSR) prerendered.jsonLd.set(id, json);
  useEffect(() => {
    // Replace any copy left by the prerendered HTML.
    document.head.querySelectorAll(`script[data-ld="${id}"]`).forEach((n) => n.remove());
    const el = document.createElement("script");
    el.type = "application/ld+json";
    el.dataset.ld = id;
    el.textContent = json;
    document.head.appendChild(el);
    return () => el.remove();
  }, [id, json]);
}
