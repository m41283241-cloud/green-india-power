import { Link } from "react-router-dom";
import type { Product } from "../lib/types";
import { formatINR } from "../lib/whatsapp";

export function ProductCard({ product }: { product: Product }) {
  const prices = product.variants.map((v) => v.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const priceText = min === max ? formatINR(min) : `${formatINR(min)} – ${formatINR(max)}`;

  return (
    <article className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-xl">
      <Link to={`/product/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-gradient-to-br from-brand-50 to-brand-100">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-brand-600/60" aria-hidden="true">
            <svg viewBox="0 0 64 64" className="h-16 w-16" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="10" y="14" width="44" height="30" rx="2" />
              <path d="M10 24h44M10 34h44M22 14v30M34 14v30M46 14v30M32 44v8M22 52h20" />
            </svg>
          </div>
        )}
        {product.featured && (
          <span className="absolute left-3 top-3 rounded-full bg-saffron-500 px-3 py-1 text-xs font-bold text-white">
            Best seller
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-base font-bold leading-snug text-brand-900">
          <Link to={`/product/${product.slug}`} className="hover:text-brand-600">{product.name}</Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-brand-900/70">{product.description}</p>
        <div className="mt-auto flex items-center justify-between pt-4">
          <p className="font-display text-lg font-extrabold text-brand-700">
            <span className="sr-only">Price from </span>{priceText}
          </p>
          <Link to={`/product/${product.slug}`} className="btn-ghost !px-3 !py-1.5 text-xs">View</Link>
        </div>
      </div>
    </article>
  );
}
