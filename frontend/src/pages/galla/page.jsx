import { Link } from "react-router-dom";
import SEOMeta from "@/components/SEOMeta";
import { Icon } from "./icon";
import { MobileMenu } from "./mobile-menu";
import s from "./page.module.css";

// LAUNCH CONFIG: edit all copy, links and media here. Public assets use root-relative URLs.
const g = {
  name: "Galla", maker: "Studio Form, Indore", footer: "Galla by Studio Form",
  footerSub: "Offline GST billing app · Built in Indore, India",
  title: "Galla: Offline GST Billing App for Indian Shops",
  description: "Scan, bill, collect UPI and track Udhaar, even without internet. Your books stay on your own phone.",
  headline: "Offline GST billing for every dukaan",
  site: "https://studioform.app",
  icon: "/galla/galla-icon-1024.png", smallIcon: "/galla/galla-icon-32.png", appleIcon: "/galla/apple-touch-icon.png",
  logo: "/galla/apple-touch-icon.png", studioLogo: "/images/STUDIO FORM.png", socialLogo: "/galla/galla-logo.png",
  contactRoute: "/contact", demo: "[DEMO_VIDEO_LINK]", email: "info@studioform.app", phone: "+91 731 408 6183", hunt: "[PRODUCT_HUNT_LINK]",
  shots: [
    "/galla/galla-screen-1.jpg",
    "/galla/galla-screen-2.png",
    "/galla/galla-screen-3.png",
    "/galla/galla-screen-4.jpg",
    "/galla/galla-screen-5.jpg",
    "/galla/galla-screen-6.jpg",
  ],
  captions: [
    "POS and billing",
    "Barcode scanner",
    "Udhaar customer ledger",
    "Invoices & bill history",
    "Shop dashboard",
    "Inventory & low-stock alerts",
  ],
  // Which screenshots appear in the hero: [left, centre, right] (indexes into shots)
  heroShots: [4, 0, 2],
  nav: [{ label: "Features", href: "#features" }, { label: "How it works", href: "#how" }, { label: "FAQ", href: "#faq" }],
  menu: "Menu", skip: "Skip to content", ctaShort: "Contact us", ctaPrimary: "Contact Studio Form", watch: "Watch demo", seeApp: "See the app",
  huntLabel: "Launching on Product Hunt",
  trust: ["Works in airplane mode", "GST invoices", "UPI QR", "WhatsApp sharing"],
  featuresTitle: "Built for the shop counter", features: [
    ["pos", "Works fully offline", "Bill without internet. Your data stays on your phone."],
    ["scan", "Barcode scanning", "Scan packets with your phone camera: EAN, UPC, Code 128 and QR."],
    ["customers", "Udhaar ledger", "Track credit and repayments for each customer."],
    ["wallet", "Split payments + UPI QR", "Take cash and UPI in one bill, with a QR for the exact remaining balance."],
    ["invoices", "GST invoices", "Create local and interstate GST invoices or a Bill of Supply as A4 or 80mm PDFs."],
    ["cart", "WhatsApp sharing", "Send the invoice PDF straight to the customer."],
  ],
  extras: ["Label printing", "Returns", "Daily sales and profit reports", "Google Drive backup"],
  steps: ["Add your products and stock", "Scan and bill", "Share the invoice and track Udhaar"],
  screens: "See it in action", video: "Demo video",
  faq: [
    ["Does it work without internet?", "Yes, billing, scanning and PDF creation work offline. Sharing on WhatsApp and UPI payment settlement need internet."],
    ["Is my data safe?", "Data is stored on your phone. Keep backups private, as backup files are not encrypted."],
    ["Can I use it on two phones?", "Each phone keeps its own books and its own invoice numbers, so do not bill on two phones for the same GST registration."],
    ["Is it free?", "[PRICING_ANSWER]"],
  ],
  cta: "Ready to bill without worrying about the internet?",
};

const configured = (value) => !value.startsWith("[");

function embedUrl(value) {
  if (!configured(value)) return;
  const url = new URL(value);
  const id = url.hostname === "youtu.be" ? url.pathname.slice(1) :
    /^(www\.|m\.)?youtube\.com$/.test(url.hostname) && (url.searchParams.get("v") || url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)$/)?.[1]);
  if (!id || !/^[\w-]{11}$/.test(id)) throw new Error("Set DEMO_VIDEO_LINK to a YouTube video URL.");
  return `https://www.youtube-nocookie.com/embed/${id}`;
}

const PLACEHOLDER_ICONS = ["pos", "scan", "customers", "invoices", "wallet", "cart"];

function ContactCta({ short = false }) {
  const label = short ? g.ctaShort : g.ctaPrimary;
  return <Link className={s.button} to={g.contactRoute}>{label} <span aria-hidden="true">→</span></Link>;
}

function Phone({ index, hero = false, decorative = false }) {
  const alt = decorative ? "" : `${g.name}: ${g.captions[index]}`;
  return <div className={s.phone}>{configured(g.shots[index]) ?
    <img src={g.shots[index]} alt={alt} loading={hero ? "eager" : "lazy"} /> :
    <div className={s.preview} aria-hidden="true"><b>{g.name}</b><div className={s.paper}>
      <Icon name={PLACEHOLDER_ICONS[index % PLACEHOLDER_ICONS.length]} size={36} />
      <strong>{g.captions[index]}</strong><i /><i /><i /><div className={s.barcode} /></div></div>}</div>;
}

export default function GallaPage() {
  const video = embedUrl(g.demo);
  const faq = g.faq.filter(([, answer]) => configured(answer)); // unfinished answers stay hidden
  const [left, centre, right] = g.heroShots;
  return <div className={s.page} id="top">
    <SEOMeta
      title={g.title}
      exactTitle
      description={g.description}
      keywords="Galla, offline GST billing app, dukaan billing, barcode scanner POS, udhaar ledger, UPI QR billing, Studio Form"
      ogTitle={g.title}
      ogDescription={g.description}
      ogImage={g.socialLogo}
      ogImageWidth="2240"
      ogImageHeight="1024"
      ogImageAlt={g.name}
      canonicalUrl={`${g.site}/galla`}
    />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap" precedence="default" />
    <a className={s.skip} href="#main">{g.skip}</a>
    <header className={`${s.header} ${s.dark}`}><div className={s.headerInner}>
      <a className={s.brand} href="#top">
        <img className={s.logoIcon} src={g.logo} alt="" width={36} height={36} />
        <span>{g.name}</span>
      </a>
      <nav className={s.desktop}>{g.nav.map(n => <a key={n.href} href={n.href}>{n.label}</a>)}</nav>
      <ContactCta short /><MobileMenu links={g.nav} label={g.menu} />
    </div></header>
    <main id="main">
      <section className={`${s.hero} ${s.dark}`}><div className={`${s.wrap} ${s.heroGrid}`}>
        <div>
          <p className={s.byline}>Built by {g.maker}</p>
          <h1>{g.headline}</h1>
          <p className={s.lead}>{g.description}</p>
          <div className={s.actions}><ContactCta />
            <a className={s.secondary} href={video ? "#demo" : "#screens"}><span aria-hidden="true">▷</span> {video ? g.watch : g.seeApp}</a></div>
        </div>
        <div className={s.cluster}>
          <div className={s.slotLeft}><Phone index={left} decorative /></div>
          <div className={s.slotMain}><Phone index={centre} hero /></div>
          <div className={s.slotRight}><Phone index={right} decorative /></div>
          <span className={s.stamp}><Icon name="check" size={16} />{g.features[0][1]}</span>
        </div>
      </div></section>

      <div className={s.wrap}>
        <ul className={s.trust}>{g.trust.map(t => <li key={t}><Icon name="check" size={13} />{t}</li>)}</ul>
      </div>

      <section id="features" className={s.section}><div className={s.wrap}>
        <h2>{g.featuresTitle}</h2>
        <div className={s.grid}>{g.features.map(([icon, title, desc]) => <article key={title}><Icon name={icon} size={25} /><h3>{title}</h3><p>{desc}</p></article>)}</div>
        <ul className={s.extras}>{g.extras.map(x => <li key={x}><Icon name="check" size={15} />{x}</li>)}</ul>
      </div></section>

      <section id="how" className={s.section}><div className={s.wrap}>
        <h2>{g.nav[1].label}</h2>
        <ol className={s.steps}>{g.steps.map(x => <li key={x}>{x}</li>)}</ol>
      </div></section>

      <section className={s.tint}><div className={s.wrap}>
        <h2 id="screens">{g.screens}</h2>
        <div className={s.gallery} role="region" aria-labelledby="screens" tabIndex={0}>
          {g.shots.map((_, i) => <figure key={i}><Phone index={i} /><figcaption>{g.captions[i]}</figcaption></figure>)}
        </div>
      </div></section>

      {video && <section id="demo" className={s.section}><div className={s.wrap}>
        <h2>{g.video}</h2>
        <div className={s.video}><iframe src={video} title={g.video} loading="lazy" allowFullScreen /></div>
      </div></section>}

      {faq.length > 0 && <section id="faq" className={s.section}><div className={`${s.wrap} ${s.faq}`}>
        <h2>{g.nav[2].label}</h2>
        <div>{faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </div></section>}

      <section className={`${s.ctaBand} ${s.dark}`}><div className={s.wrap}>
        <h2>{g.cta}</h2><ContactCta />
      </div></section>
    </main>
    <footer className={s.footer}>
      <div className={s.footerBrand}>
        <div className={s.footerMarks}>
          <a className={s.brand} href="#top">
            <img className={s.logoIcon} src={g.logo} alt="" width={36} height={36} />
            <span>{g.name}</span>
          </a>
          <span className={s.byTag}>by</span>
          <Link className={s.studioLink} to="/" aria-label="Studio Form">
            <img className={s.studioLogo} src={g.studioLogo} alt="Studio Form" width={62} height={62} loading="lazy" />
          </Link>
        </div>
        <p className={s.footerNote}>{g.footerSub}</p>
      </div>
      <div className={s.footerContact}>
        <a href={`mailto:${g.email}`}>{g.email}</a>
        <span className={s.dot} aria-hidden="true">·</span>
        <a href={`tel:${g.phone.replace(/\s+/g, "")}`}>{g.phone}</a>
        <span className={s.dot} aria-hidden="true">·</span>
        <Link className={s.footerAction} to={g.contactRoute}>Contact Studio Form →</Link>
        {configured(g.hunt) && <><span className={s.dot} aria-hidden="true">·</span><a href={g.hunt}>{g.huntLabel}</a></>}
      </div>
    </footer>
  </div>;
}