import { Link } from "react-router-dom";
import { useCollection, useSettings } from "../lib/data";
import { DEFAULT_CATEGORIES, DEFAULT_PRODUCTS } from "../lib/catalogue";
import type { Category, Product, Testimonial } from "../lib/types";
import { ProductCard } from "../components/ProductCard";
import { EnquiryForm } from "../components/EnquiryForm";
import { waLink } from "../lib/whatsapp";
import { useDocumentMeta } from "../lib/useDocumentMeta";

export function Home() {
  const settings = useSettings();
  const { items: products } = useCollection<Product>("products", { publishedOnly: true, fallback: DEFAULT_PRODUCTS });
  const { items: categories } = useCollection<Category>("categories", { publishedOnly: true, fallback: DEFAULT_CATEGORIES });
  const { items: testimonials } = useCollection<Testimonial>("testimonials", { publishedOnly: true, fallback: [] });
  useDocumentMeta(settings.seoTitle, settings.seoDescription);

  const featured = products.filter((p) => p.featured).sort((a, b) => a.order - b.order).slice(0, 4);
  const orderedCategories = [...categories].sort((a, b) => a.order - b.order);
  const wa = waLink(settings.whatsappNumber, "Hello Green India Power, I would like to know more about your solar cleaning products.");

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-600 text-white">
        <div className="absolute inset-0 opacity-20" aria-hidden="true">
          <div className="absolute -right-20 -top-20 h-96 w-96 rounded-full bg-saffron-500 blur-3xl" />
          <div className="absolute -bottom-32 left-10 h-96 w-96 rounded-full bg-brand-400 blur-3xl" />
        </div>
        <div className="section relative grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-28">
          <div className="animate-fade-up">
            <p className="eyebrow !bg-white/15 !text-white">{settings.tagline}</p>
            <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">{settings.heroHeadline}</h1>
            <p className="mt-5 max-w-xl text-lg text-brand-100">{settings.heroSubheading}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/products" className="btn-primary !bg-white !text-brand-900 hover:!bg-brand-50">Shop Products</Link>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp">Contact on WhatsApp</a>
            </div>
            <p className="mt-6 text-sm font-semibold text-saffron-500">{settings.slogan}</p>
          </div>

          <div className="animate-fade-up" style={{ animationDelay: "0.15s" }}>
            {settings.heroImageUrl ? (
              <img src={settings.heroImageUrl} alt="Solar panel being cleaned with a brush" className="aspect-[4/3] w-full rounded-3xl object-cover shadow-2xl" fetchPriority="high" />
            ) : (
              <SolarIllustration />
            )}
          </div>
        </div>
      </section>

      {/* Featured categories */}
      <section className="section">
        <div className="mb-10 max-w-2xl">
          <span className="eyebrow">Our range</span>
          <h2 className="text-3xl font-bold sm:text-4xl">Shop by category</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {orderedCategories.map((c) => (
            <Link
              key={c.id}
              to={`/category/${c.slug}`}
              className="card group p-6 transition hover:-translate-y-1 hover:border-brand-400 hover:shadow-xl"
            >
              <h3 className="font-display text-lg font-bold text-brand-900 group-hover:text-brand-600">{c.name}</h3>
              <p className="mt-2 text-sm text-brand-900/70">{c.description}</p>
              <span className="mt-4 inline-block text-sm font-semibold text-brand-600">Browse →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Best sellers */}
      {featured.length > 0 && (
        <section className="bg-brand-50/60">
          <div className="section">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="eyebrow">Best sellers</span>
                <h2 className="text-3xl font-bold sm:text-4xl">Popular solar cleaning products</h2>
              </div>
              <Link to="/products" className="btn-ghost">View all products</Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* Why choose */}
      <section className="section">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="eyebrow">Why choose us</span>
            <h2 className="text-3xl font-bold sm:text-4xl">Why Choose GREEN INDIA POWER</h2>
            <p className="mt-4 text-brand-900/75">
              Clear prices, every size and variant listed, and a direct line to us on WhatsApp. No account needed to enquire.
            </p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {[
              ["Transparent pricing", "Every variant and price is listed on the product page."],
              ["Full size range", "Brushes and dusters from 8 ft to 6 m, plus head-only replacements."],
              ["Quick WhatsApp enquiry", "Send your product and variant in one tap."],
              ["Dealer & distributor friendly", "Enquire about stocking our products in your area."],
            ].map(([title, text]) => (
              <li key={title} className="card p-6">
                <h3 className="font-display text-base font-bold text-brand-800">{title}</h3>
                <p className="mt-2 text-sm text-brand-900/70">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Product advantages */}
      <section className="bg-brand-900 text-white">
        <div className="section">
          <div className="mb-10 max-w-2xl">
            <span className="eyebrow !bg-white/10 !text-brand-200">Product advantages</span>
            <h2 className="text-3xl font-bold sm:text-4xl">Built for solar panel cleaning</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              ["Wet or dry cleaning", "Choose a brush with water connection, without water, or a dry microfibre duster."],
              ["Telescopic poles", "Adjustable lengths so you can reach rooftop and ground-mounted arrays."],
              ["Cleaning chemicals", "Panel cleaning solution and zinc spray for mounting structures, sold separately."],
            ].map(([title, text]) => (
              <div key={title} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <h3 className="font-display text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm text-brand-100/80">{text}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-xs text-brand-200/70">
            Product claims are as stated in the supplier catalogue. Cleaning results depend on conditions and are not guaranteed.
          </p>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section">
        <div className="mb-10 max-w-2xl">
          <span className="eyebrow">Testimonials</span>
          <h2 className="text-3xl font-bold sm:text-4xl">What customers say</h2>
        </div>
        {testimonials.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.sort((a, b) => a.order - b.order).map((t) => (
              <figure key={t.id} className="card p-6">
                <blockquote className="text-brand-900/80">“{t.text}”</blockquote>
                <figcaption className="mt-4 text-sm font-semibold text-brand-800">
                  {t.name}{t.location ? `, ${t.location}` : ""}
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <figure key={n} className="card border-dashed p-6">
                <blockquote className="text-brand-900/50 italic">[Customer testimonial {n}, to be supplied]</blockquote>
                <figcaption className="mt-4 text-sm text-brand-900/50">[Customer name, location]</figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      {/* Enquiry */}
      <section className="bg-brand-50/60">
        <div className="section grid gap-12 lg:grid-cols-2 lg:items-start">
          <div>
            <span className="eyebrow">Product enquiry</span>
            <h2 className="text-3xl font-bold sm:text-4xl">Ask us about a product</h2>
            <p className="mt-4 text-brand-900/75">
              Tell us what you need and we will reply with availability and ordering details. Or message us on WhatsApp.
            </p>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp mt-6">Contact on WhatsApp</a>
          </div>
          <EnquiryForm type="general" title="General enquiry" subtitle="We reply on the mobile number you provide." />
        </div>
      </section>
    </>
  );
}

function SolarIllustration() {
  return (
    <svg viewBox="0 0 480 360" className="w-full rounded-3xl bg-white/5 p-6 shadow-2xl" role="img" aria-label="Illustration of a solar panel array with a cleaning brush">
      <defs>
        <linearGradient id="panel" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#1e3a8a" />
          <stop offset="1" stopColor="#0c4a6e" />
        </linearGradient>
        <radialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fde68a" />
          <stop offset="1" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="380" cy="70" r="90" fill="url(#sun)" />
      {[0, 1, 2].map((row) =>
        [0, 1, 2, 3].map((col) => (
          <g key={`${row}-${col}`} transform={`translate(${60 + col * 92} ${120 + row * 66}) skewY(-6)`}>
            <rect width="84" height="58" rx="4" fill="url(#panel)" stroke="#cbd5e1" strokeWidth="2" />
            <path d="M28 0V58M56 0V58M0 19H84M0 39H84" stroke="#93c5fd" strokeOpacity="0.5" strokeWidth="1" />
          </g>
        )),
      )}
      <g>
        <rect x="150" y="60" width="210" height="12" rx="6" fill="#86efac" />
        <path d="M150 66 L140 96" stroke="#e2e8f0" strokeWidth="3" />
        <rect x="300" y="72" width="14" height="30" rx="3" fill="#e2e8f0" />
      </g>
      <path d="M40 330 H440" stroke="#4ade80" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
