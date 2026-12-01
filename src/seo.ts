export type Page = "home" | "about" | "services" | "vehicle" | "motorcycle" | "commercial" | "vehicle-passing" | "coverage" | "branches" | "contact" | "quote";

export const siteUrl = "https://quickgroup.services";

export const routePaths: Record<Page, string> = {
  home: "/",
  about: "/about/",
  services: "/services/",
  vehicle: "/vehicle-insurance/",
  motorcycle: "/motorcycle-insurance/",
  commercial: "/commercial-vehicle-insurance/",
  "vehicle-passing": "/vehicle-passing-services/",
  coverage: "/insurance-coverage/",
  branches: "/branches/",
  contact: "/contact/",
  quote: "/",
};

export const pageSeo: Record<Page, { title: string; description: string; heading: string }> = {
  home: {
    title: "Vehicle Insurance UAE | QUICK GROUP",
    description: "Explore vehicle, motorcycle and commercial vehicle insurance options from QUICK GROUP. Request a quote across the UAE or visit our Abu Dhabi and Al Ain offices.",
    heading: "Vehicle, motorcycle and commercial insurance across the UAE",
  },
  about: {
    title: "About QUICK GROUP | UAE Insurance Services",
    description: "Learn about QUICK GROUP and our customer focused insurance enquiry services for vehicle owners and businesses across the UAE.",
    heading: "About QUICK GROUP",
  },
  services: {
    title: "Insurance Services | QUICK GROUP UAE",
    description: "Explore vehicle, motorcycle, commercial vehicle and vehicle passing enquiry services from QUICK GROUP across the UAE.",
    heading: "Insurance and vehicle services",
  },
  vehicle: {
    title: "Vehicle Insurance UAE | TPL & Comprehensive | QUICK GROUP",
    description: "Request vehicle insurance options for sedans, saloons, station wagons, MPVs and pickups. Ask QUICK GROUP about TPL and Comprehensive cover across the UAE.",
    heading: "Vehicle insurance options in the UAE",
  },
  motorcycle: {
    title: "Motorcycle Insurance UAE | QUICK GROUP",
    description: "Ask QUICK GROUP about TPL and Comprehensive motorcycle insurance options in the UAE. Send your motorcycle details to request available options.",
    heading: "Motorcycle insurance options in the UAE",
  },
  commercial: {
    title: "Commercial Vehicle Insurance UAE | QUICK GROUP",
    description: "Request commercial vehicle insurance options for trucks, trailers, buses, water tankers and business fleets across the UAE.",
    heading: "Commercial vehicle insurance in the UAE",
  },
  "vehicle-passing": {
    title: "Vehicle Passing Services | QUICK GROUP UAE",
    description: "Contact QUICK GROUP about vehicle passing service enquiries in the UAE. Message our team on WhatsApp for information about available assistance.",
    heading: "Vehicle passing service enquiries in the UAE",
  },
  coverage: {
    title: "TPL vs Comprehensive Vehicle Insurance | QUICK GROUP",
    description: "Understand the general differences between Third Party Liability (TPL) and Comprehensive motor insurance in the UAE. Policy terms set the actual cover.",
    heading: "Compare TPL and Comprehensive insurance",
  },
  branches: {
    title: "Our Branches in Abu Dhabi and Al Ain | QUICK GROUP",
    description: "Find QUICK GROUP offices in Mussafah M4 and M40 in Abu Dhabi, and Sanaiya in Al Ain. View addresses and map directions.",
    heading: "QUICK GROUP branch locations in Abu Dhabi and Al Ain",
  },
  contact: {
    title: "Contact QUICK GROUP | Abu Dhabi & Al Ain",
    description: "Contact QUICK GROUP by phone, WhatsApp or email, or find our offices in Mussafah Abu Dhabi and Al Ain Sanaiya.",
    heading: "Contact QUICK GROUP",
  },
  quote: {
    title: "Request an Insurance Quote | QUICK GROUP",
    description: "Send QUICK GROUP your vehicle and coverage details to enquire about available UAE insurance options.",
    heading: "Request an insurance quote",
  },
};

export function pageHref(page: Page): string {
  return page === "quote" ? "/#quote" : routePaths[page];
}

const branchData = [
  {
    name: "QUICK GROUP - Mussafah M4",
    streetAddress: "Office No. 2, Building No. 8, Near Daman Medical, Mussafah M4",
    addressLocality: "Abu Dhabi",
    addressRegion: "Abu Dhabi",
    map: "https://maps.app.goo.gl/RTPVpJPgnRVP6UYU8?g_st=iw",
  },
  {
    name: "QUICK GROUP - Mussafah M40",
    streetAddress: "Building No. 01, Office No. 01, Near Heavy Vehicle Inspection Center, Mussafah M40",
    addressLocality: "Abu Dhabi",
    addressRegion: "Abu Dhabi",
    map: "https://maps.app.goo.gl/jWhWRbPqNrWkvx4B6",
  },
  {
    name: "QUICK GROUP - Al Ain Sanaiya",
    streetAddress: "Office No. 60, Near Al Mubarak Hypermarket, Al Ain Sanaiya",
    addressLocality: "Al Ain",
    addressRegion: "Abu Dhabi",
    map: "https://www.google.com/maps?q=24.1904853,55.7629804",
  },
];

export function structuredDataFor(page: Page): object {
  const url = `${siteUrl}${routePaths[page]}`;
  const metadata = pageSeo[page];
  const agencyId = `${siteUrl}/#agency`;
  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: `${siteUrl}/`,
      name: "QUICK GROUP",
      inLanguage: "en-AE",
      publisher: { "@id": agencyId },
    },
    {
      "@type": "InsuranceAgency",
      "@id": agencyId,
      name: "QUICK GROUP",
      url: `${siteUrl}/`,
      logo: `${siteUrl}/quick-group-logo-transparent.png`,
      image: `${siteUrl}/quick-group-logo-transparent.png`,
      description: pageSeo.home.description,
      email: "quickcarreg@gmail.com",
      telephone: "+971563883991",
      areaServed: { "@type": "Country", name: "United Arab Emirates" },
      address: {
        "@type": "PostalAddress",
        addressCountry: "AE",
        addressRegion: "Abu Dhabi",
      },
      subOrganization: branchData.map((branch, index) => ({
        "@type": "InsuranceAgency",
        "@id": `${siteUrl}/#branch-${index + 1}`,
        name: branch.name,
        telephone: "+971563883991",
        email: "quickcarreg@gmail.com",
        url: `${siteUrl}/branches/`,
        hasMap: branch.map,
        address: {
          "@type": "PostalAddress",
          streetAddress: branch.streetAddress,
          addressLocality: branch.addressLocality,
          addressRegion: branch.addressRegion,
          addressCountry: "AE",
        },
      })),
    },
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: metadata.title,
      description: metadata.description,
      inLanguage: "en-AE",
      isPartOf: { "@id": `${siteUrl}/#website` },
      about: { "@id": agencyId },
    },
  ];

  if (["vehicle", "motorcycle", "commercial", "vehicle-passing"].includes(page)) {
    graph.push({
      "@type": "Service",
      "@id": `${url}#service`,
      name: metadata.heading,
      description: metadata.description,
      areaServed: { "@type": "Country", name: "United Arab Emirates" },
      provider: { "@id": agencyId },
      url,
    });
  }

  if (page === "home") {
    graph.push({
      "@type": "FAQPage",
      "@id": `${siteUrl}/#faq`,
      mainEntity: [
        {
          "@type": "Question",
          name: "Which vehicle insurance options can I enquire about?",
          acceptedAnswer: { "@type": "Answer", text: "QUICK GROUP accepts enquiries for vehicle, motorcycle and commercial vehicle insurance, including TPL and Comprehensive options where available. Final cover depends on the insurer and policy terms." },
        },
        {
          "@type": "Question",
          name: "Where are QUICK GROUP offices located?",
          acceptedAnswer: { "@type": "Answer", text: "QUICK GROUP lists offices in Mussafah M4 and Mussafah M40 in Abu Dhabi, and Al Ain Sanaiya. See the branches page for addresses and map directions." },
        },
        {
          "@type": "Question",
          name: "Can I request insurance help from another emirate?",
          acceptedAnswer: { "@type": "Answer", text: "Yes. QUICK GROUP accepts insurance enquiries across the UAE. Customers can send a request through the website or contact the team by phone, email or WhatsApp." },
        },
      ],
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

export function applySeo(page: Page): void {
  if (typeof document === "undefined") return;
  const metadata = pageSeo[page];
  const canonical = `${siteUrl}${routePaths[page]}`;
  document.title = metadata.title;

  const setMeta = (key: string, value: string, attribute = "name") => {
    let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
    if (!tag) {
      tag = document.createElement("meta");
      tag.setAttribute(attribute, key);
      document.head.append(tag);
    }
    tag.content = value;
  };
  setMeta("description", metadata.description);
  setMeta("robots", page === "quote" ? "noindex,follow" : "index,follow,max-image-preview:large");
  setMeta("og:title", metadata.title, "property");
  setMeta("og:description", metadata.description, "property");
  setMeta("og:url", canonical, "property");
  setMeta("og:type", "website", "property");
  setMeta("og:site_name", "QUICK GROUP", "property");
  setMeta("og:locale", "en_AE", "property");
  setMeta("og:image", `${siteUrl}/quick-group-logo-transparent.png`, "property");
  setMeta("twitter:card", "summary");
  setMeta("twitter:title", metadata.title);
  setMeta("twitter:description", metadata.description);
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.append(link);
  }
  link.href = canonical;
  let data = document.getElementById("structured-data") as HTMLScriptElement | null;
  if (!data) {
    data = document.createElement("script");
    data.id = "structured-data";
    data.type = "application/ld+json";
    document.head.append(data);
  }
  data.textContent = JSON.stringify(structuredDataFor(page));
}
