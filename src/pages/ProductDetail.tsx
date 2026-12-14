import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useCollection, useSettings } from "../lib/data";
import { DEFAULT_CATEGORIES, DEFAULT_PRODUCTS } from "../lib/catalogue";
import type { Category, Product } from "../lib/types";
import { ProductCard } from "../components/ProductCard";
import { formatINR, productEnquiryMessage, waLink } from "../lib/whatsapp";
import { useDocumentMeta } from "../lib/useDocumentMeta";

export function ProductDetail() {
  const { slug } = useParams();
  const settings = useSettings();
  const { items: products, loading } = useCollection<Product>("products", { publishedOnly: true, fallback: DEFAULT_PRODUCTS });
  const { items: categories } = useCollection<Category>("categories", { publishedOnly: true, fallback: DEFAULT_CATEGORIES });

  const product = products.find((p) => p.slug === slug);
  const category = categories.find((c) => c.id === product?.categoryId);
  const related = useMemo(
    () => products.filter((p) => p.categoryId === product?.categoryId && p.id !== product?.id).slice(0, 4),
    [products, product],
  );

  const [variantIndex, setVariantIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setVariantIndex(0);
    setQuantity(1);
  }, [slug]);

  useDocumentMeta(
    product ? `${product.name} | ${settings.businessName}` : `Product | ${settings.businessName}`,
    product?.description,
  );

  // Product structured data (JSON-LD) for search engines.
  useEffect(() => {
    if (!product) return;
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "product-jsonld";
    script.text = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: product.description,
      brand: { "@type": "Brand", name: settings.businessName },
      image: product.imageUrl || undefined,
      offers: product.variants.map((v) => ({
        "@type": "Offer",
        name: v.label,
        price: v.price,
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
      })),
    });
    document.getElementById("product-jsonld")?.remove();
    document.head.appendChild(script);
    return () => script.remove();
  }, [product, settings.businessName]);

  if (loading) return <section className="section"><p role="status">Loading product…</p></section>;

  if (!product) {
    return (
      <section className="section text-center">
        <h1 className="text-3xl font-bold">Product not found</h1>
        <p className="mt-2 text-brand-900/70">It may have been removed or is not published yet.</p>
        <Link to="/products" className="btn-primary mt-6">Back to all products</Link>
      </section>
    );
  }

  const variant = product.variants[variantIndex] ?? product.variants[0];
  const total = variant ? variant.price * quantity : 0;
  const message = productEnquiryMessage(product.name, variant?.label ?? "Standard", quantity);
  const waUrl = waLink(settings.whatsappNumber, message);

  function enquireOnWhatsApp() {
    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <>
      <section className="section pb-6">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-brand-900/60">
          <Link to="/" className="hover:text-brand-700">Home</Link> /{" "}
          <Link to="/products" className="hover:text-brand-700">Products</Link>
          {category && <> / <Link to={`/category/${category.slug}`} className="hover:text-brand-700">{category.name}</Link></>}
          {" "}/ <span className="text-brand-900">{product.name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2">
          <div className="card overflow-hidden bg-gradient-to-br from-brand-50 to-brand-100">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} className="aspect-square w-full object-cover" fetchPriority="high" />
            ) : (
              <div className="flex aspect-square items-center justify-center text-brand-600/50" role="img" aria-label="Product image not yet uploaded">
                <p className="text-center text-sm">Product photo to be uploaded<br />from the admin dashboard</p>
              </div>
            )}
          </div>

          <div>
            {category && <span className="eyebrow">{category.name}</span>}
            <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl">{product.name}</h1>
            <p className="mt-4 text-brand-900/75">{product.description}</p>

            <div className="mt-6">
              <p className="text-sm font-semibold text-brand-900">Select variant</p>
              <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Variant">
                {product.variants.map((v, i) => (
                  <button
                    key={v.label}
                    type="button"
                    role="radio"
                    aria-checked={i === variantIndex}
                    onClick={() => setVariantIndex(i)}
                    className={`rounded-xl border-2 px-4 py-2.5 text-left transition ${
                      i === variantIndex ? "border-brand-600 bg-brand-50" : "border-brand-100 hover:border-brand-300"
                    }`}
                  >
                    <span className="block text-sm font-semibold text-brand-900">{v.label}</span>
                    <span className="block text-sm text-brand-700">{formatINR(v.price)}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-6">
              <div>
                <p className="text-sm font-semibold text-brand-900" id="qty-label">Quantity</p>
                <div className="mt-2 inline-flex items-center rounded-full border border-brand-200" role="group" aria-labelledby="qty-label">
                  <button type="button" className="h-10 w-10 rounded-l-full text-lg font-bold hover:bg-brand-50" onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">−</button>
                  <span className="w-12 text-center font-semibold" aria-live="polite">{quantity}</span>
                  <button type="button" className="h-10 w-10 rounded-r-full text-lg font-bold hover:bg-brand-50" onClick={() => setQuantity((q) => Math.min(999, q + 1))} aria-label="Increase quantity">+</button>
                </div>
              </div>
              <div>
                <p className="text-sm text-brand-900/60">Price for {quantity} × {variant?.label}</p>
                <p className="font-display text-3xl font-extrabold text-brand-700">{formatINR(total)}</p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" onClick={enquireOnWhatsApp} className="btn-whatsapp">Enquire on WhatsApp</button>
              <a href={`mailto:${settings.email}?subject=${encodeURIComponent(`Enquiry: ${product.name}`)}&body=${encodeURIComponent(message)}`} className="btn-ghost">Email us</a>
            </div>
            <p className="mt-3 text-xs text-brand-900/60">Prices are shown in Indian Rupees and may change. Final price and availability are confirmed on WhatsApp.</p>

            <div className="mt-8">
              <h2 className="text-lg font-bold">Features</h2>
              <ul className="mt-3 space-y-2">
                {product.features.map((f) => (
                  <li key={f} className="flex gap-2 text-brand-900/80">
                    <span aria-hidden="true" className="mt-1 text-brand-600">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            {product.supplierNote && (
              <div className="mt-6 rounded-xl bg-saffron-500/10 p-4 text-sm text-brand-900/80">
                <p className="font-semibold">Supplier catalogue note</p>
                <p className="mt-1">{product.supplierNote}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section bg-brand-50/60">
          <h2 className="mb-8 text-2xl font-bold">Related products</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </>
  );
}
