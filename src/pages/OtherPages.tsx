import { Link } from "react-router-dom";
import { useCollection, useSettings } from "../lib/data";
import type { GalleryImage, Project } from "../lib/types";
import { EnquiryForm } from "../components/EnquiryForm";
import { waLink } from "../lib/whatsapp";
import { useDocumentMeta } from "../lib/useDocumentMeta";

function PageHero({ title, text }: { title: string; text?: string }) {
  return (
    <section className="bg-gradient-to-br from-brand-900 to-brand-700 text-white">
      <div className="section py-14">
        <h1 className="text-4xl font-extrabold sm:text-5xl">{title}</h1>
        {text && <p className="mt-3 max-w-2xl text-brand-100">{text}</p>}
      </div>
    </section>
  );
}

export function About() {
  const settings = useSettings();
  useDocumentMeta(`About Us | ${settings.businessName}`, "About GREEN INDIA POWER, Kanpur's solar cleaning equipment supplier.");
  return (
    <>
      <PageHero title="About Us" text={settings.tagline} />
      <section className="section grid gap-12 lg:grid-cols-2">
        <div className="space-y-5 text-lg leading-relaxed text-brand-900/80">
          <p>{settings.aboutText}</p>
          <p>
            We stock brushes, dusters, cleaning chemicals and sprinkler systems. Our aim is to make it simple for
            solar owners and installers to find the right product, see the price, and get an answer quickly.
          </p>
          <p className="font-semibold text-brand-800">{settings.slogan}</p>
          <p className="text-sm text-brand-900/50">
            [Establishment year, team details and certifications: to be added by the owner when supplied.]
          </p>
        </div>
        <div className="card p-8">
          <h2 className="text-xl font-bold">Talk to us</h2>
          <ul className="mt-4 space-y-3 text-brand-900/80">
            <li>Email: <a className="font-semibold text-brand-700" href={`mailto:${settings.email}`}>{settings.email}</a></li>
            <li>WhatsApp: <a className="font-semibold text-brand-700" href={waLink(settings.whatsappNumber, "Hello GREEN INDIA POWER")} target="_blank" rel="noopener noreferrer">{settings.phone}</a></li>
          </ul>
          <Link to="/products" className="btn-primary mt-6">Shop products</Link>
        </div>
      </section>
    </>
  );
}

export function Projects() {
  const settings = useSettings();
  useDocumentMeta(`Projects | ${settings.businessName}`, "Solar cleaning and installation projects by GREEN INDIA POWER.");
  const { items, loading } = useCollection<Project>("projects", { publishedOnly: true, fallback: [] });
  const list = [...items].sort((a, b) => a.order - b.order);
  return (
    <>
      <PageHero title="Projects" text="Selected solar cleaning and equipment supply projects." />
      <section className="section">
        {loading ? (
          <p role="status">Loading…</p>
        ) : list.length === 0 ? (
          <div className="card border-dashed p-10 text-center text-brand-900/60">
            [Project case studies will appear here once supplied. Add them from the admin dashboard.]
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {list.map((p) => (
              <article key={p.id} className="card overflow-hidden">
                {p.imageUrl && <img src={p.imageUrl} alt={p.title} loading="lazy" className="aspect-video w-full object-cover" />}
                <div className="p-6">
                  <h2 className="font-display text-lg font-bold">{p.title}</h2>
                  {p.location && <p className="text-sm font-semibold text-brand-600">{p.location}</p>}
                  <p className="mt-2 text-sm text-brand-900/75">{p.description}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export function Gallery() {
  const settings = useSettings();
  useDocumentMeta(`Product Gallery | ${settings.businessName}`, "Photos of GREEN INDIA POWER solar cleaning products.");
  const { items, loading } = useCollection<GalleryImage>("gallery", { publishedOnly: true, fallback: [] });
  const list = [...items].sort((a, b) => a.order - b.order);
  return (
    <>
      <PageHero title="Product Gallery" text="Photos of our solar cleaning products." />
      <section className="section">
        {loading ? (
          <p role="status">Loading…</p>
        ) : list.length === 0 ? (
          <div className="card border-dashed p-10 text-center text-brand-900/60">
            [Gallery photos will appear here once uploaded from the admin dashboard.]
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {list.map((g) => (
              <figure key={g.id} className="overflow-hidden rounded-2xl bg-brand-50">
                <img src={g.imageUrl} alt={g.caption || "Product photo"} loading="lazy" className="aspect-square w-full object-cover transition duration-500 hover:scale-105" />
                {g.caption && <figcaption className="p-3 text-sm text-brand-900/75">{g.caption}</figcaption>}
              </figure>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export function Dealer() {
  const settings = useSettings();
  useDocumentMeta(`Dealer & Distributor Enquiry | ${settings.businessName}`, "Become a dealer or distributor for GREEN INDIA POWER solar cleaning products.");
  return (
    <>
      <PageHero title="Dealer / Distributor Enquiry" text={settings.dealerNote} />
      <section className="section grid gap-10 lg:grid-cols-2">
        <EnquiryForm type="dealer" title="Dealer enquiry" subtitle="For shops and retailers." />
        <EnquiryForm type="distributor" title="Distributor enquiry" subtitle="For distributors covering a region." />
      </section>
    </>
  );
}

export function Contact() {
  const settings = useSettings();
  useDocumentMeta(`Contact Us | ${settings.businessName}`, "Contact GREEN INDIA POWER by WhatsApp, email or enquiry form.");
  const wa = waLink(settings.whatsappNumber, "Hello Green India Power, I have a question.");
  return (
    <>
      <PageHero title="Contact Us" text={settings.tagline} />
      <section className="section grid gap-12 lg:grid-cols-2 lg:items-start">
        <div className="space-y-6">
          <div className="card p-8">
            <p className="font-display text-2xl font-extrabold text-brand-900">{settings.businessName}</p>
            <p className="text-brand-700">{settings.tagline}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp">WhatsApp: {settings.phone}</a>
              <a href={`mailto:${settings.email}`} className="btn-ghost">Email us</a>
            </div>
            <p className="mt-4 text-sm text-brand-900/70">Email: {settings.email}</p>
          </div>
        </div>
        <EnquiryForm type="general" title="Send us a message" subtitle="We reply on the mobile number you provide." />
      </section>
    </>
  );
}

export function Legal({ kind }: { kind: "privacy" | "terms" }) {
  const settings = useSettings();
  const isPrivacy = kind === "privacy";
  useDocumentMeta(`${isPrivacy ? "Privacy Policy" : "Terms and Conditions"} | ${settings.businessName}`);
  return (
    <>
      <PageHero title={isPrivacy ? "Privacy Policy" : "Terms and Conditions"} />
      <section className="section max-w-3xl space-y-5 text-brand-900/80">
        <div className="rounded-xl bg-saffron-500/10 p-4 text-sm font-semibold text-saffron-600">
          Draft text. Must be reviewed by the owner or a qualified advisor before publishing.
        </div>
        {isPrivacy ? (
          <>
            <p>We collect only what you give us in an enquiry: your name, mobile number, optional email and your message. We use it to reply to you about your enquiry.</p>
            <p>We do not sell your details. Enquiries are stored securely and are seen only by the GREEN INDIA POWER team.</p>
            <p>To ask for your details to be corrected or deleted, contact us at {settings.email}.</p>
          </>
        ) : (
          <>
            <p>Product prices and specifications are shown as listed by the supplier and may change. Final price and availability are confirmed when you contact us.</p>
            <p>Supplier warranties and guarantees are the supplier's, not GREEN INDIA POWER's, and are shown as claims from the supplier catalogue.</p>
            <p>Sizes and variants are as listed on each product page. Please check the variant before ordering.</p>
          </>
        )}
      </section>
    </>
  );
}

export function NotFound() {
  useDocumentMeta("Page not found | GREEN INDIA POWER");
  return (
    <section className="section text-center">
      <h1 className="text-4xl font-extrabold">Page not found</h1>
      <p className="mt-3 text-brand-900/70">The page you are looking for does not exist.</p>
      <Link to="/" className="btn-primary mt-8">Back to home</Link>
    </section>
  );
}
