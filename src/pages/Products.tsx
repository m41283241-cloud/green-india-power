import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { useCollection, useSettings } from "../lib/data";
import { DEFAULT_CATEGORIES, DEFAULT_PRODUCTS } from "../lib/catalogue";
import type { Category, Product } from "../lib/types";
import { ProductCard } from "../components/ProductCard";
import { EnquiryForm } from "../components/EnquiryForm";
import { waLink } from "../lib/whatsapp";
import { useDocumentMeta } from "../lib/useDocumentMeta";

/** Used for /products (all) and /category/:slug (one category). */
export function Products() {
  const { slug } = useParams();
  const settings = useSettings();
  const { items: products, loading } = useCollection<Product>("products", { publishedOnly: true, fallback: DEFAULT_PRODUCTS });
  const { items: categories } = useCollection<Category>("categories", { publishedOnly: true, fallback: DEFAULT_CATEGORIES });

  const category = slug ? categories.find((c) => c.slug === slug) : undefined;
  const orderedCategories = [...categories].sort((a, b) => a.order - b.order);

  const list = useMemo(
    () =>
      products
        .filter((p) => (category ? p.categoryId === category.id : true))
        .sort((a, b) => a.order - b.order),
    [products, category],
  );

  const title = slug
    ? category?.name ?? "Category not found"
    : "All Products";
  useDocumentMeta(
    `${title} | ${settings.businessName}`,
    category?.description ?? "Solar panel cleaning brushes, dusters, chemicals and sprinklers with clear prices and variants.",
  );

  if (slug && !category && !loading) {
    return (
      <section className="section text-center">
        <h1 className="text-3xl font-bold">Category not found</h1>
        <Link to="/products" className="btn-primary mt-6">View all products</Link>
      </section>
    );
  }

  const enquireWa = waLink(settings.whatsappNumber, `Hello Green India Power, I am interested in ${category?.name ?? "your products"}. Please share availability and ordering details.`);

  return (
    <>
      <section className="bg-gradient-to-br from-brand-900 to-brand-700 text-white">
        <div className="section py-14">
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-brand-200">
            <Link to="/" className="hover:text-white">Home</Link> / <Link to="/products" className="hover:text-white">Products</Link>
            {category && <> / <span className="text-white">{category.name}</span></>}
          </nav>
          <h1 className="text-4xl font-extrabold sm:text-5xl">{title}</h1>
          {category?.description && <p className="mt-3 max-w-2xl text-brand-100">{category.description}</p>}
        </div>
      </section>

      <section className="section">
        <div className="mb-10 flex flex-wrap gap-2" role="navigation" aria-label="Product categories">
          <Link to="/products" className={`rounded-full px-4 py-2 text-sm font-semibold transition ${!slug ? "bg-brand-600 text-white" : "border border-brand-200 text-brand-800 hover:bg-brand-50"}`}>
            All
          </Link>
          {orderedCategories.map((c) => (
            <Link
              key={c.id}
              to={`/category/${c.slug}`}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${slug === c.slug ? "bg-brand-600 text-white" : "border border-brand-200 text-brand-800 hover:bg-brand-50"}`}
            >
              {c.name}
            </Link>
          ))}
        </div>

        {loading ? (
          <p className="text-brand-900/60" role="status">Loading products…</p>
        ) : list.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        ) : (
          <div className="card p-10 text-center">
            <h2 className="text-xl font-bold">Products coming soon</h2>
            <p className="mt-2 text-brand-900/70">We are adding products to this category. Contact us for what is available now.</p>
            <a href={enquireWa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp mt-6">Ask on WhatsApp</a>
          </div>
        )}

        {slug && (
          <div className="mt-16 grid gap-10 lg:grid-cols-2">
            <div>
              <h2 className="text-2xl font-bold">Need help choosing?</h2>
              <p className="mt-2 text-brand-900/70">Tell us your panel setup and we will suggest the right size or product.</p>
            </div>
            <EnquiryForm type="general" title="Category enquiry" productName={category?.name ?? ""} />
          </div>
        )}
      </section>
    </>
  );
}
