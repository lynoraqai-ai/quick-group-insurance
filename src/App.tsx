import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { BadgeDollarSign, Bike, BriefcaseBusiness, CarFront, FileText, Headset, Heart, Layers3, MapPin, Menu, Truck, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { applySeo, pageHref, routePaths } from "./seo";
import type { Page } from "./seo";

type Service = { title: string; slug: Page; icon: LucideIcon; description: string };
type Branch = { name: string; address: string; map: string; directions: string; x: number; y: number };
type QuoteFields = {
  full_name: string;
  mobile: string;
  email: string;
  emirate: string;
  insurance_category: string;
  vehicle_type: string;
  vehicle_make: string;
  vehicle_model: string;
  manufacturing_year: string;
  coverage: string;
  additional_info: string;
};
type QuoteField = keyof QuoteFields;

const services: Service[] = [
  { title: "Vehicle Insurance", slug: "vehicle", icon: CarFront, description: "Cover for sedans, saloons, station wagons, MPVs and pickups, with TPL and Comprehensive options." },
  { title: "Motorcycle Insurance", slug: "motorcycle", icon: Bike, description: "Request TPL and Comprehensive quotations for personal motorcycles and other categories." },
  { title: "Commercial Vehicle Insurance", slug: "commercial", icon: Truck, description: "Heavy trucks, hand trucks, trailers, buses, water tankers and other commercial vehicles." },
];

const reasons = [
  [BadgeDollarSign, "Competitive Insurance Prices Across the UAE"],
  [Layers3, "Multiple Insurance Solutions"],
  [Headset, "Professional Customer Assistance"],
  [FileText, "Convenient Quotation Requests"],
  [Truck, "Vehicle and Commercial Insurance Options"],
  [Heart, "Customer-Focused Services"],
  [MapPin, "Assistance Across All Seven Emirates"],
] as const;

const branches: Branch[] = [
  { name: "Mussafah M4, Abu Dhabi", address: "Near Daman Medical, Office No. 2, Building No. 8, Mussafah M4, Abu Dhabi, UAE.", map: "https://maps.app.goo.gl/RTPVpJPgnRVP6UYU8?g_st=iw", directions: "https://maps.app.goo.gl/RTPVpJPgnRVP6UYU8?g_st=iw", x: 170, y: 210 },
  { name: "Mussafah M40, Abu Dhabi", address: "Building No. 01, Office No. 01, Near Heavy Vehicle Inspection Center, Mussafah M40, Abu Dhabi, UAE.", map: "https://maps.app.goo.gl/jWhWRbPqNrWkvx4B6", directions: "https://maps.app.goo.gl/jWhWRbPqNrWkvx4B6", x: 300, y: 185 },
  { name: "Al Ain Sanaiya", address: "Office No. 60, Near Al Mubarak Hypermarket, Al Ain Sanaiya, UAE.", map: "https://www.google.com/maps?q=24.1904853,55.7629804", directions: "https://www.google.com/maps/dir/?api=1&destination=24.1904853,55.7629804", x: 640, y: 110 },
];

const vehicleTypes: Record<string, string[]> = {
  "Vehicle Insurance": ["Sedan", "Saloon", "Station Wagon", "MPV", "Pickup Vehicle"],
  "Motorcycle Insurance": ["Personal Motorcycle", "Other Motorcycle Category"],
  "Commercial Vehicle Insurance": ["Heavy Truck", "Hand Truck", "Trailer", "Bus", "Water Tanker", "Other Commercial Vehicle"],
};

const emptyQuote: QuoteFields = {
  full_name: "", mobile: "", email: "", emirate: "", insurance_category: "", vehicle_type: "",
  vehicle_make: "", vehicle_model: "", manufacturing_year: "", coverage: "", additional_info: "",
};

const emirates = ["Abu Dhabi", "Dubai", "Sharjah", "Ajman", "Fujairah", "Ras Al Khaimah", "Umm Al Quwain"];
const whatsapp = "https://wa.me/971563883991?text=";
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://iffdpjbftljgwdqhupik.supabase.co";
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_3OKuv_CAoV3MGuCh-BiwAw_k1BxIJS6";

function readPage(): Page {
  if (typeof window === "undefined") return "home";
  const pathname = window.location.pathname.replace(/\/$/, "") || "/";
  const routedPage = (Object.entries(routePaths) as [Page, string][]).find(([page, path]) => page !== "quote" && (path.replace(/\/$/, "") || "/") === pathname)?.[0];
  if (pathname !== "/" && routedPage) return routedPage;
  const hash = window.location.hash.slice(1) as Page;
  if (["home", "about", "services", "vehicle", "motorcycle", "commercial", "vehicle-passing", "coverage", "branches", "contact", "quote"].includes(hash)) return hash;
  return routedPage ?? "home";
}

function App({ initialPage }: { initialPage?: Page } = {}) {
  const [page, setPage] = useState<Page>(initialPage ?? readPage);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    applySeo(page);
    const onHashChange = () => {
      setPage(readPage());
      setMenuOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    const revealItems = document.querySelectorAll<HTMLElement>(".scroll-reveal");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -32px 0px" });

    revealItems.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [page]);

  const navPage: Page = useMemo(() => {
    if (["vehicle", "motorcycle", "commercial", "vehicle-passing", "coverage"].includes(page)) return "services";
    if (page === "quote") return "home";
    return page;
  }, [page]);

  return (
    <>
      <header className="site-header">
        <div className="wrap header-row">
          <a className="brand" href={pageHref("home")} aria-label="QUICK GROUP home"><img src="/quick-group-logo-transparent.png" alt="QUICK GROUP" /></a>
          <a className="button button-primary header-quote" href={pageHref("quote")}>Get Free Quote</a>
          <button className="menu-toggle" type="button" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={22} aria-hidden="true"/> : <Menu size={22} aria-hidden="true"/>}</button>
          <nav className={menuOpen ? "main-nav open" : "main-nav"} aria-label="Main navigation">
            {(["home", "about", "services", "branches", "contact"] as Page[]).map((item) => (
              <a key={item} href={pageHref(item)} className={navPage === item ? "active" : ""}>{item === "home" ? "Home" : item === "about" ? "About Us" : item === "services" ? "Insurance Services" : item === "branches" ? "Our Branches" : "Contact Us"}</a>
            ))}
          </nav>
        </div>
      </header>

      <main key={page}>
        {page === "home" && <HomePage />}
        {page === "about" && <AboutPage />}
        {page === "services" && <ServicesPage />}
        {(page === "vehicle" || page === "motorcycle" || page === "commercial") && <ServicePage page={page} />}
        {page === "vehicle-passing" && <VehiclePassingPage />}
        {page === "coverage" && <CoveragePage />}
        {page === "branches" && <BranchesPage />}
        {page === "contact" && <ContactPage />}
        {page === "quote" && <QuotePage />}
      </main>

      <Footer />
      <a className="whatsapp-float" href={`${whatsapp}${encodeURIComponent("Hello QUICK GROUP, I would like to get an insurance quotation. Please assist me.")}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><WhatsAppIcon/></a>
    </>
  );
}

function PageHero({ title, subtitle }: { title: string; subtitle: string }) {
  return <section className="page-hero"><div className="wrap"><h1>{title}</h1><p>{subtitle}</p></div></section>;
}

function SectionTitle({ eyebrow, title, text }: { eyebrow?: string; title: string; text?: string }) {
  return <div className="section-heading">{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h2>{title}</h2>{text && <p>{text}</p>}</div>;
}

function IconCard({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text?: string }) {
  return <article className="card icon-card"><div className="icon-box" aria-hidden="true"><Icon size={26} strokeWidth={1.8}/></div><h3>{title}</h3>{text && <p>{text}</p>}</article>;
}

function WhatsAppIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a9.8 9.8 0 0 0-8.42 14.82L2.3 21.7l5.03-1.28A9.8 9.8 0 1 0 12 2Z"/><path d="M8.2 7.7c.23-.52.47-.53.7-.54h.58c.18 0 .42.07.54.4l.8 1.93c.1.24.1.42-.03.63l-.48.63c-.16.18-.32.36-.14.67.18.32.78 1.26 1.68 2.04 1.15 1 2.11 1.31 2.43 1.46.31.15.5.13.68-.08l.88-1.04c.2-.24.42-.28.68-.18l1.9.9c.28.14.47.21.53.34.07.13.07.76-.18 1.49-.25.73-1.43 1.34-1.98 1.39-.5.04-1.13.07-1.83-.15-.42-.13-.96-.31-1.66-.61-2.92-1.26-4.83-4.22-4.98-4.42-.15-.2-1.19-1.58-1.19-3.01 0-1.43.75-2.13 1.02-2.42Z"/></svg>;
}

function HomePage() {
  return <>
    <section className="hero"><div className="wrap hero-content"><span className="eyebrow hero-eyebrow">Vehicle · Motorcycle · Commercial</span><h1>Your trusted insurance partner across the UAE</h1><p>Explore vehicle, motorcycle and commercial vehicle insurance options with QUICK GROUP. Request a UAE-wide enquiry online or visit our Mussafah offices in Abu Dhabi and Sanaiya office in Al Ain.</p><div className="button-row"><a className="button button-light" href={pageHref("quote")}>Get a Free Quote</a><a className="button button-outline-light" href={pageHref("services")}>Explore Our Services</a><a className="button button-outline-light" href={pageHref("contact")}>Contact Us</a></div></div></section>
    <section className="section" id="services"><div className="wrap"><SectionTitle eyebrow="What we insure" title="Vehicle insurance options across the UAE" text="Choose a category and ask our team about available TPL and Comprehensive options."/><div className="grid service-grid">{services.map((s) => <article className="card service-card" key={s.slug}><div className="icon-box" aria-hidden="true"><s.icon size={30} strokeWidth={1.8}/></div><h3>{s.title}</h3><p>{s.description}</p><a className="button button-secondary" href={pageHref(s.slug)}>Learn more</a></article>)}<article className="card service-card"><div className="icon-box" aria-hidden="true"><FileText size={28} strokeWidth={1.8}/></div><h3>Vehicle Passing Services</h3><p>Contact our team with your vehicle passing enquiry and ask about available assistance.</p><a className="button button-secondary" href={pageHref("vehicle-passing")}>Learn more</a></article><article className="card service-card"><div className="icon-box" aria-hidden="true"><BriefcaseBusiness size={28} strokeWidth={1.8}/></div><h3>Other Services</h3><p>Looking for something else? Message us directly on WhatsApp and our team will assist you.</p><a className="button button-whatsapp" href={`${whatsapp}${encodeURIComponent("Hello QUICK GROUP, I am interested in your other services. Please assist me.")}`} target="_blank" rel="noreferrer">WhatsApp Us</a></article></div></div></section>
    <section className="section section-muted"><div className="wrap"><SectionTitle eyebrow="Why QUICK GROUP" title="Why choose QUICK GROUP?" text="A straightforward, customer-focused service."/><div className="grid reason-grid">{reasons.map(([Icon, title]) => <IconCard icon={Icon} title={title} key={title}/>)}</div></div></section>
    <section className="section"><div className="wrap"><SectionTitle eyebrow="Local help" title="Visit our Abu Dhabi and Al Ain branches" text="QUICK GROUP lists two offices in Mussafah, Abu Dhabi, and one in Al Ain Sanaiya."/><div className="grid branch-grid">{branches.map((branch) => <BranchCard branch={branch} key={branch.name}/>)}</div><p><a className="button button-secondary" href={pageHref("branches")}>See all branch details and directions</a></p></div></section>
    <section className="section section-muted"><div className="wrap"><SectionTitle eyebrow="Quick answers" title="Insurance enquiries: common questions"/><div className="faq-list"><details><summary>Which vehicle insurance options can I enquire about?</summary><p>QUICK GROUP accepts enquiries for vehicle, motorcycle and commercial vehicle insurance, including TPL and Comprehensive options where available. Actual cover depends on the insurer and policy terms.</p></details><details><summary>Where are QUICK GROUP offices located?</summary><p>There are offices in Mussafah M4 and Mussafah M40 in Abu Dhabi, and Al Ain Sanaiya. Visit the branches page for the addresses and map directions.</p></details><details><summary>Can I request insurance help from another emirate?</summary><p>Yes. QUICK GROUP accepts insurance enquiries across the UAE. Send a request through the website or contact the team by phone, email or WhatsApp.</p></details></div></div></section>
    <section className="section section-muted leadership-section"><div className="wrap ceo-profile">
      <img className="ceo-photo scroll-reveal reveal-left" src="/nasir-munawar-khan-cutout.png" alt="Nasir Munawar Khan, CEO of QUICK GROUP OF COMPANIES" />
      <div className="ceo-copy scroll-reveal reveal-right"><span className="eyebrow">Our Leadership</span><h2>Nasir Munawar Khan</h2><p className="ceo-title">Chief Executive Officer</p><p>QUICK GROUP OF COMPANIES</p><a className="button button-secondary" href={pageHref("about")}>About QUICK GROUP</a></div>
    </div></section>
    <section className="cta-band"><div className="wrap"><h2>Ready to request a quotation?</h2><p>Tell us about your vehicle and our team will get back to you.</p><a className="button button-light" href={pageHref("quote")}>Get a Free Quote</a></div></section>
  </>;
}

function AboutPage() {
  return <>
    <PageHero title="About QUICK GROUP OF COMPANIES" subtitle="Accessible and competitive insurance solutions across the United Arab Emirates."/>
    <section className="section"><div className="wrap two-column">
      <div><h2>Who we are</h2><p>QUICK GROUP OF COMPANIES is committed to providing accessible and competitive insurance solutions across the United Arab Emirates.</p><p>We focus on customer satisfaction, professional assistance, convenient insurance services, and helping customers find suitable insurance solutions for their needs.</p></div>
      <div className="mission-stack"><article className="card"><span className="eyebrow">Our Mission</span><p>Our mission is to make insurance simple, accessible, and affordable for customers across the UAE by providing competitive insurance solutions, reliable support, and a professional customer experience.</p></article><article className="card"><span className="eyebrow">Our Vision</span><p>To become a trusted and recognized insurance service provider across the UAE through quality service, transparency, and long-term customer relationships.</p></article></div>
    </div></section>
    <section className="section section-muted leadership-section"><div className="wrap ceo-profile">
      <img className="ceo-photo scroll-reveal reveal-left" src="/nasir-munawar-khan-cutout.png" alt="Nasir Munawar Khan, CEO of QUICK GROUP OF COMPANIES" />
      <div className="ceo-copy scroll-reveal reveal-right"><span className="eyebrow">Our Leadership</span><h2>Nasir Munawar Khan</h2><p className="ceo-title">Chief Executive Officer</p><p>QUICK GROUP OF COMPANIES</p></div>
    </div></section>
    <section className="section"><div className="wrap"><SectionTitle title="Why choose QUICK GROUP?"/><div className="grid reason-grid">{reasons.map(([Icon, title]) => <IconCard icon={Icon} title={title} key={title}/>)}</div></div></section>
  </>;
}

function ServicesPage() {
  return <><PageHero title="Insurance Services" subtitle="Vehicle, motorcycle and commercial vehicle insurance enquiries across the UAE, with TPL and Comprehensive options where available."/><section className="section"><div className="wrap"><div className="grid service-grid">{services.map((s) => <article className="card service-card" key={s.slug}><div className="icon-box"><s.icon size={30} strokeWidth={1.8}/></div><h3>{s.title}</h3><p>{s.description}</p><div className="button-row compact"><a className="button button-primary" href={pageHref("quote")} onClick={() => { sessionStorage.setItem("quote-category", s.title); }}>Get a Quote</a><a className="button button-whatsapp" href={`${whatsapp}${encodeURIComponent(`Hello QUICK GROUP, I am interested in ${s.title}. Please assist me.`)}`} target="_blank" rel="noreferrer">WhatsApp</a></div></article>)}<article className="card service-card"><div className="icon-box"><FileText size={28} strokeWidth={1.8}/></div><h3>Vehicle Passing Services</h3><p>Contact our team with your vehicle passing enquiry and ask about available assistance.</p><a className="button button-secondary" href={pageHref("vehicle-passing")}>Learn more</a></article><article className="card service-card"><div className="icon-box"><BriefcaseBusiness size={28} strokeWidth={1.8}/></div><h3>Other Services</h3><p>Looking for something else? Message us directly on WhatsApp and our team will assist you.</p><a className="button button-whatsapp" href={`${whatsapp}${encodeURIComponent("Hello QUICK GROUP, I am interested in your other services. Please assist me.")}`} target="_blank" rel="noreferrer">WhatsApp Us</a></article></div></div></section></>;
}

function VehiclePassingPage() {
  return <><PageHero title="Vehicle Passing Services" subtitle="Contact QUICK GROUP for help with vehicle passing enquiries."/><section className="section"><div className="wrap two-column"><div><h2>How can we help?</h2><p>Tell us about your vehicle and what assistance you need. Our team can explain the available next steps for your enquiry.</p><a className="button button-whatsapp" href={`${whatsapp}${encodeURIComponent("Hello QUICK GROUP, I need help with vehicle passing services. Please assist me.")}`} target="_blank" rel="noreferrer">WhatsApp Our Team</a></div><article className="card"><h3>Contact QUICK GROUP</h3><p>Message us on WhatsApp and our team will respond to your vehicle passing enquiry.</p><a href="tel:+971563883991">+971 56 388 3991</a></article></div></section></>;
}

const detailContent: Record<Exclude<Page, "home" | "about" | "services" | "vehicle-passing" | "coverage" | "branches" | "contact" | "quote">, { title: string; subtitle: string; heading: string; categories: string[]; description: string }> = {
  vehicle: { title: "Vehicle Insurance", subtitle: "Insurance solutions for everyday passenger and light vehicles.", heading: "Available vehicle categories", categories: ["Sedan", "Saloon", "Station Wagon", "MPV", "Pickup Vehicles"], description: "Select your vehicle type and preferred coverage – Third Party Liability (TPL) or Comprehensive – and we will request available options for you." },
  motorcycle: { title: "Motorcycle Insurance", subtitle: "Insurance solutions for personal motorcycles.", heading: "Available categories", categories: ["Personal Motorcycles", "Different Motorcycle Categories"], description: "Request available TPL and Comprehensive insurance quotations for your motorcycle." },
  commercial: { title: "Commercial Vehicle Insurance", subtitle: "Solutions for fleet owners and business customers.", heading: "Available categories", categories: ["Heavy Trucks", "Hand Trucks", "Trailers", "Buses", "Water Tankers", "Other Commercial Vehicles"], description: "Whether you operate a single vehicle or a whole fleet, tell us what you need and we will request suitable options." },
};

function ServicePage({ page }: { page: "vehicle" | "motorcycle" | "commercial" }) {
  const service = detailContent[page];
  const category = services.find((s) => s.slug === page)?.title || "Vehicle Insurance";
  return <><PageHero title={service.title} subtitle={service.subtitle}/><section className="section"><div className="wrap two-column"><div><h2>{service.heading}</h2><div className="pill-list">{service.categories.map((x) => <span className="pill" key={x}>{x}</span>)}</div><p>{service.description}</p><div className="button-row"><a className="button button-primary" href={pageHref("quote")} onClick={() => sessionStorage.setItem("quote-category", category)}>Get a Quote</a><a className="button button-whatsapp" href={`${whatsapp}${encodeURIComponent(`Hello QUICK GROUP, I am interested in ${category}. Please assist me.`)}`} target="_blank" rel="noreferrer">WhatsApp Enquiry</a></div></div><article className="card"><h3>Coverage options</h3><p>TPL and Comprehensive options may be available. Coverage and benefits depend on the insurer’s policy terms. <a href={pageHref("coverage")}>Compare coverage</a></p></article></div></section></>;
}

function CoveragePage() {
  return <><PageHero title="Insurance Coverage" subtitle="Understand the general differences between Third Party Liability (TPL) and Comprehensive motor insurance."/><section className="section"><div className="wrap"><div className="grid coverage-cards"><article className="card"><span className="eyebrow">TPL</span><h3>Third Party Liability</h3><ul><li>Third-party liability protection.</li><li>Cover for eligible third-party damages and injuries.</li><li>Affordable insurance options.</li><li>Coverage subject to the insurer's policy terms.</li></ul></article><article className="card"><span className="eyebrow">Comprehensive</span><h3>Comprehensive Insurance</h3><ul><li>Broader vehicle protection.</li><li>Own-vehicle damage cover, subject to policy terms.</li><li>Additional benefits available depending on the insurer.</li><li>Suitable options for different requirements.</li></ul></article></div><div className="table-scroll"><table><thead><tr><th>Coverage</th><th>TPL</th><th>Comprehensive</th></tr></thead><tbody><tr><th>Third-party damages &amp; injuries</th><td>Eligible cover per policy</td><td>Eligible cover per policy</td></tr><tr><th>Own-vehicle damage</th><td>Not the focus of TPL</td><td>Cover subject to policy terms</td></tr><tr><th>Additional benefits</th><td>Depends on insurer</td><td>Depends on insurer</td></tr><tr><th>Price level</th><td>Generally more affordable</td><td>Generally higher than TPL</td></tr></tbody></table></div><p className="note">This is a general overview only. Actual coverage, exclusions and benefits are defined by the insurer's policy document. No quotation is final until confirmed by the insurer.</p><a className="button button-primary" href={pageHref("quote")}>Get a Quote</a></div></section></>;
}

function BranchesPage() {
  const [selected, setSelected] = useState<number | null>(null);
  const active = selected === null ? null : branches[selected];
  return <><PageHero title="Our Branches" subtitle="Visit one of our three offices in Abu Dhabi and Al Ain."/><section className="section"><div className="wrap"><div className="grid branch-grid">{branches.map((branch) => <BranchCard branch={branch} key={branch.name}/>)}</div><div className="map-heading"><h2>Branch locations</h2><p>Select a marker to see the branch details. Schematic map – use the buttons for exact Google Maps locations.</p></div><div className="map-panel"><svg viewBox="0 0 800 380" role="img" aria-label="Schematic map showing three branch locations"><rect width="800" height="380" fill="#E8D5BF"/><path d="M0 300 Q200 250 380 285 T800 240 V380 H0Z" fill="#E8D5BF"/><path d="M60 250 Q330 190 560 130 T780 70" stroke="#E8D5BF" strokeWidth="9" fill="none"/><path d="M60 250 Q330 190 560 130 T780 70" stroke="#FE7522" strokeWidth="1.5" fill="none" strokeDasharray="8 6"/><text x="40" y="330" fill="#0E3655" fontSize="14">Abu Dhabi</text><text x="560" y="90" fill="#0E3655" fontSize="14">Al Ain</text>{branches.map((b, i) => <g key={b.name} className="map-marker" role="button" tabIndex={0} aria-label={b.name} onClick={() => setSelected(i)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") setSelected(i); }}><circle cx={b.x} cy={b.y} r={selected === i ? 19 : 14} fill={selected === i ? "#FE7522" : "#0E3655"}/><circle cx={b.x} cy={b.y} r="5" fill="#E8D5BF"/><text x={b.x} y={b.y + 34} textAnchor="middle" fill="#0E3655" fontSize="13" fontWeight="600">{b.name.replace(", Abu Dhabi", "")}</text></g>)}</svg></div><div className="branch-detail" aria-live="polite">{active ? <><strong>{active.name}</strong><p>{active.address}</p><a href={active.directions} target="_blank" rel="noreferrer">Get directions</a></> : "Select a marker to view branch details."}</div></div></section></>;
}

function BranchCard({ branch }: { branch: Branch }) {
  return <article className="card branch-card"><div className="icon-box" aria-hidden="true"><MapPin size={26} strokeWidth={1.8}/></div><h3>{branch.name}</h3><p>{branch.address}</p><div className="button-row compact"><a className="button button-primary" href={branch.map} target="_blank" rel="noreferrer">Open Google Maps</a><a className="button button-secondary" href={branch.directions} target="_blank" rel="noreferrer">Get Directions</a></div></article>;
}

function ContactPage() {
  const [values, setValues] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showLinks, setShowLinks] = useState(false);
  const messageText = `Name: ${values.name}\nEmail: ${values.email}\n\n${values.message}`;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (values.name.trim().length < 3) next.name = "Please enter your name.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email.trim())) next.email = "Enter a valid email.";
    if (values.message.trim().length < 5) next.message = "Please enter a message.";
    setErrors(next);
    if (Object.keys(next).length === 0) setShowLinks(true);
  };
  return <><PageHero title="Contact Us" subtitle="We are happy to help with your insurance enquiry."/><section className="section"><div className="wrap contact-layout"><div><h2>Get in touch</h2><p><strong>Email:</strong> <a href="mailto:quickcarreg@gmail.com">quickcarreg@gmail.com</a></p><p><strong>WhatsApp:</strong> <a href="https://wa.me/971563883991" target="_blank" rel="noreferrer">+971 56 388 3991</a></p><p><a className="button button-whatsapp" href={`${whatsapp}${encodeURIComponent("Hello QUICK GROUP, I would like some assistance.")}`} target="_blank" rel="noreferrer">Chat on WhatsApp</a></p><h3>Branches</h3>{branches.map((b) => <p key={b.name}><strong>{b.name}</strong><br/>{b.address}<br/><a href={b.directions} target="_blank" rel="noreferrer">Get directions</a></p>)}</div><form className="form-card contact-form" onSubmit={submit} noValidate><Field label="Full name" error={errors.name}><input value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} /></Field><Field label="Email address" error={errors.email}><input type="email" value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} /></Field><Field label="Message" error={errors.message}><textarea rows={4} value={values.message} onChange={(e) => setValues({ ...values, message: e.target.value })} /></Field><button className="button button-primary" type="submit">Prepare message</button>{showLinks && <p className="notice success" role="status">Your message is ready. <a href={`mailto:quickcarreg@gmail.com?subject=${encodeURIComponent("Website enquiry")}&body=${encodeURIComponent(messageText)}`}>Email us</a> or <a href={`${whatsapp}${encodeURIComponent(messageText)}`} target="_blank" rel="noreferrer">send via WhatsApp</a>.</p>}</form></div></section></>;
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return <div className="field"><label>{label}{children}</label>{error && <span className="error" role="alert">{error}</span>}</div>;
}

function QuotePage() {
  const [values, setValues] = useState<QuoteFields>(() => ({ ...emptyQuote, insurance_category: sessionStorage.getItem("quote-category") || "" }));
  const [errors, setErrors] = useState<Partial<Record<QuoteField, string>>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "saved" | "failed">("idle");
  const types = vehicleTypes[values.insurance_category] || [];
  const yearNow = new Date().getFullYear() + 1;

  const validate = () => {
    const next: Partial<Record<QuoteField, string>> = {};
    if (values.full_name.trim().length < 3) next.full_name = "Please enter your full name.";
    if (!/^\+?[0-9 ]{9,15}$/.test(values.mobile.trim())) next.mobile = "Enter a valid mobile number.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email.trim())) next.email = "Enter a valid email address.";
    if (!values.emirate) next.emirate = "Please select an Emirate.";
    if (!values.insurance_category) next.insurance_category = "Please select a category.";
    if (!values.vehicle_type) next.vehicle_type = "Please select a vehicle type.";
    if (!values.vehicle_make.trim() || values.vehicle_make.length > 60) next.vehicle_make = "Please enter the vehicle make (up to 60 characters).";
    if (!values.vehicle_model.trim() || values.vehicle_model.length > 60) next.vehicle_model = "Please enter the vehicle model (up to 60 characters).";
    const year = Number(values.manufacturing_year);
    if (!/^\d{4}$/.test(values.manufacturing_year) || year < 1970 || year > yearNow) next.manufacturing_year = `Enter a valid year (1970–${yearNow}).`;
    if (!values.coverage) next.coverage = "Please select a coverage type.";
    if (values.additional_info.length > 1000) next.additional_info = "Keep additional information under 1000 characters.";
    setErrors(next);
    return next;
  };

  const update = <K extends QuoteField>(field: K, value: QuoteFields[K]) => {
    setValues((current) => ({ ...current, [field]: value, ...(field === "insurance_category" ? { vehicle_type: "" } : {}) }));
    setErrors((current) => ({ ...current, [field]: undefined, ...(field === "insurance_category" ? { vehicle_type: undefined } : {}) }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (Object.keys(validate()).length > 0) {
      document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    setStatus("submitting");
    try {
      const response = await fetch(`${supabaseUrl}/functions/v1/submit-quote`, {
        method: "POST",
        headers: {
          apikey: supabaseKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...values,
          full_name: values.full_name.trim(), mobile: values.mobile.trim(), email: values.email.trim(),
          vehicle_make: values.vehicle_make.trim(), vehicle_model: values.vehicle_model.trim(),
          manufacturing_year: Number(values.manufacturing_year), additional_info: values.additional_info.trim(),
        }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.error || `Submission failed (${response.status})`);
      }
      setStatus("saved");
    } catch (error) {
      console.error("quote submission failed", error);
      setStatus("failed");
    }
  };

  const enquiry = `QUICK GROUP insurance enquiry\nName: ${values.full_name}\nMobile: ${values.mobile}\nEmail: ${values.email}\nEmirate: ${values.emirate}\nCategory: ${values.insurance_category}\nVehicle type: ${values.vehicle_type}\nMake/Model: ${values.vehicle_make} ${values.vehicle_model}\nYear: ${values.manufacturing_year}\nCoverage: ${values.coverage}\nNotes: ${values.additional_info || "-"}`;

  return <><PageHero title="Get a Quote" subtitle="Send us your details and we will get back to you. This is an enquiry only – no quotation or approval is issued by this form."/><section className="section"><div className="wrap quote-wrap">{status === "saved" ? <div className="card result-card success"><h2>Thank you — your enquiry has been saved</h2><p>Your details have been saved. Our team will contact you. You can also send them on WhatsApp or email for a faster reply. No insurance is approved or quoted until confirmed by the insurer.</p><div className="button-row"><a className="button button-whatsapp" href={`${whatsapp}${encodeURIComponent(enquiry)}`} target="_blank" rel="noreferrer">Send via WhatsApp</a><a className="button button-secondary" href={`mailto:quickcarreg@gmail.com?subject=${encodeURIComponent(`Insurance enquiry – ${values.insurance_category}`)}&body=${encodeURIComponent(enquiry)}`}>Send via Email</a><button className="button button-primary" onClick={() => { setValues(emptyQuote); setStatus("idle"); }}>Send another enquiry</button></div></div> : <form className="form-card quote-form" onSubmit={submit} noValidate>
    <Field label="Full name *" error={errors.full_name}><input autoComplete="name" maxLength={120} value={values.full_name} onChange={(e) => update("full_name", e.target.value)} aria-invalid={!!errors.full_name}/></Field>
    <Field label="Mobile number *" error={errors.mobile}><input type="tel" autoComplete="tel" placeholder="+971 5X XXX XXXX" value={values.mobile} onChange={(e) => update("mobile", e.target.value)} aria-invalid={!!errors.mobile}/></Field>
    <Field label="Email address *" error={errors.email}><input type="email" autoComplete="email" value={values.email} onChange={(e) => update("email", e.target.value)} aria-invalid={!!errors.email}/></Field>
    <Field label="Emirate *" error={errors.emirate}><select value={values.emirate} onChange={(e) => update("emirate", e.target.value)} aria-invalid={!!errors.emirate}><option value="">Select Emirate</option>{emirates.map((item) => <option key={item}>{item}</option>)}</select></Field>
    <Field label="Insurance category *" error={errors.insurance_category}><select value={values.insurance_category} onChange={(e) => update("insurance_category", e.target.value)} aria-invalid={!!errors.insurance_category}><option value="">Select category</option>{Object.keys(vehicleTypes).map((item) => <option key={item}>{item}</option>)}</select></Field>
    <Field label="Vehicle type *" error={errors.vehicle_type}><select value={values.vehicle_type} onChange={(e) => update("vehicle_type", e.target.value)} aria-invalid={!!errors.vehicle_type} disabled={!types.length}><option value="">{types.length ? "Select vehicle type" : "Select category first"}</option>{types.map((item) => <option key={item}>{item}</option>)}</select></Field>
    <Field label="Vehicle make *" error={errors.vehicle_make}><input maxLength={60} value={values.vehicle_make} onChange={(e) => update("vehicle_make", e.target.value)} aria-invalid={!!errors.vehicle_make}/></Field>
    <Field label="Vehicle model *" error={errors.vehicle_model}><input maxLength={60} value={values.vehicle_model} onChange={(e) => update("vehicle_model", e.target.value)} aria-invalid={!!errors.vehicle_model}/></Field>
    <Field label="Manufacturing year *" error={errors.manufacturing_year}><input inputMode="numeric" maxLength={4} placeholder="e.g. 2020" value={values.manufacturing_year} onChange={(e) => update("manufacturing_year", e.target.value)} aria-invalid={!!errors.manufacturing_year}/></Field>
    <Field label="Insurance coverage *" error={errors.coverage}><select value={values.coverage} onChange={(e) => update("coverage", e.target.value)} aria-invalid={!!errors.coverage}><option value="">Select coverage</option><option>TPL</option><option>Comprehensive</option></select></Field>
    <Field label="Additional information" error={errors.additional_info}><textarea className="full-width" rows={3} maxLength={1000} value={values.additional_info} onChange={(e) => update("additional_info", e.target.value)} aria-invalid={!!errors.additional_info}/></Field>
    <div className="form-actions"><button className="button button-primary" type="submit" disabled={status === "submitting"}>{status === "submitting" ? "Submitting…" : "Submit enquiry"}</button>{status === "failed" && <p className="notice error-notice" role="alert">We could not save your enquiry automatically. Please send it using <a href={`${whatsapp}${encodeURIComponent(enquiry)}`} target="_blank" rel="noreferrer">WhatsApp</a> or <a href={`mailto:quickcarreg@gmail.com?subject=${encodeURIComponent("Insurance enquiry")}&body=${encodeURIComponent(enquiry)}`}>email</a>.</p>}</div>
  </form>}</div></section></>;
}

function Footer() {
  return <footer className="site-footer"><div className="wrap footer-grid"><div><a className="footer-logo" href={pageHref("home")}><img src="/quick-group-logo-transparent.png" alt="QUICK GROUP"/></a><p>Vehicle, motorcycle and commercial vehicle insurance enquiries across the UAE.</p></div><div><h3>Pages</h3><a href={pageHref("about")}>About Us</a><a href={pageHref("vehicle")}>Vehicle Insurance</a><a href={pageHref("motorcycle")}>Motorcycle Insurance</a><a href={pageHref("commercial")}>Commercial Insurance</a><a href={pageHref("coverage")}>Insurance Coverage</a><a href={pageHref("quote")}>Get a Quote</a></div><div><h3>Contact</h3><a href="mailto:quickcarreg@gmail.com">quickcarreg@gmail.com</a><a href="https://wa.me/971563883991" target="_blank" rel="noreferrer">+971 56 388 3991</a><a href={pageHref("branches")}>Our three branches</a></div></div><div className="wrap copyright">© 2026 QUICK GROUP. All rights reserved. Coverage is subject to the insurer's policy terms.</div></footer>;
}

export { App };
export default App;
