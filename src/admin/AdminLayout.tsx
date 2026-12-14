import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { collection, onSnapshot, orderBy, query, limit } from "firebase/firestore";
import { ADMIN_EMAIL, auth, db, firebaseConfigured } from "../lib/firebase";
import { useCollection } from "../lib/data";
import type { Category, Enquiry, Product } from "../lib/types";
import { PageHeader, Spinner } from "./adminShared";
import { Logo } from "../components/Logo";
import { useDocumentMeta } from "../lib/useDocumentMeta";

const nav = [
  { to: "/admin", label: "Dashboard", end: true },
  { to: "/admin/products", label: "Products" },
  { to: "/admin/content", label: "Categories & Content" },
  { to: "/admin/enquiries", label: "Enquiries" },
  { to: "/admin/settings", label: "Website Settings" },
];

export function AdminLayout() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  async function logout() {
    if (auth) await signOut(auth);
    navigate("/admin/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-brand-50/50 lg:flex">
      <aside className={`${menuOpen ? "block" : "hidden"} border-r border-brand-100 bg-white lg:sticky lg:top-0 lg:block lg:h-screen lg:w-64`}>
        <div className="flex items-center gap-3 border-b border-brand-100 p-5">
          <Logo src="/logo.jpeg" className="h-10 w-10" />
          <div>
            <p className="font-display text-sm font-extrabold text-brand-900">Admin Panel</p>
            <p className="text-xs text-brand-900/60">GREEN INDIA POWER</p>
          </div>
        </div>
        <nav className="grid gap-1 p-3" aria-label="Admin">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `rounded-xl px-4 py-2.5 text-sm font-semibold transition ${isActive ? "bg-brand-600 text-white" : "text-brand-900/80 hover:bg-brand-50"}`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <a href="/" target="_blank" rel="noopener noreferrer" className="mt-4 rounded-xl px-4 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50">
            View live website ↗
          </a>
        </nav>
        <div className="mt-auto border-t border-brand-100 p-4 text-xs text-brand-900/60">
          <p className="truncate">{ADMIN_EMAIL}</p>
          <button type="button" onClick={logout} className="btn-ghost mt-3 w-full !py-2 text-xs">Sign out</button>
        </div>
      </aside>

      <div className="flex-1">
        <header className="flex items-center justify-between border-b border-brand-100 bg-white px-4 py-3 lg:hidden">
          <p className="font-display font-bold text-brand-900">Admin Panel</p>
          <button type="button" className="btn-ghost !py-1.5 text-xs" aria-expanded={menuOpen} onClick={() => setMenuOpen((v) => !v)}>
            {menuOpen ? "Close menu" : "Menu"}
          </button>
        </header>

        <div className="p-4 sm:p-6 lg:p-8">
          {!firebaseConfigured && (
            <div role="alert" className="mb-6 rounded-xl border border-saffron-500/40 bg-saffron-500/10 p-4 text-sm text-saffron-600">
              <strong>Firebase is not connected.</strong> Changes cannot be saved until the settings in .env.local are added. See the README setup guide.
            </div>
          )}
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export function Dashboard() {
  useDocumentMeta("Dashboard | Admin");
  const { items: products, loading: pLoading } = useCollection<Product>("products");
  const { items: categories } = useCollection<Category>("categories");
  const [recent, setRecent] = useState<Enquiry[] | null>(null);

  useEffect(() => {
    if (!db) return setRecent([]);
    return onSnapshot(
      query(collection(db, "enquiries"), orderBy("createdAt", "desc"), limit(6)),
      (snap) => setRecent(snap.docs.map((d) => ({ ...(d.data() as Omit<Enquiry, "id">), id: d.id }))),
      () => setRecent([]),
    );
  }, []);

  const newCount = (recent ?? []).filter((e) => e.status === "new").length;
  const published = products.filter((p) => p.published).length;

  return (
    <>
      <PageHeader title="Dashboard">Overview of your website. Changes you save here appear on the live site.</PageHeader>

      {pLoading ? <Spinner /> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Products" value={products.length} sub={`${published} published`} />
          <Stat label="Categories" value={categories.length} />
          <Stat label="New enquiries" value={newCount} sub="from the latest 6" />
          <Stat label="Products hidden" value={products.length - published} sub="not shown on site" />
        </div>
      )}

      <div className="mt-8 card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">Latest enquiries</h2>
          <NavLink to="/admin/enquiries" className="text-sm font-semibold text-brand-700 hover:underline">View all</NavLink>
        </div>
        {recent === null ? <Spinner /> : recent.length === 0 ? (
          <p className="text-sm text-brand-900/60">No enquiries yet.</p>
        ) : (
          <ul className="divide-y divide-brand-100">
            {recent.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <span className="font-semibold text-brand-900">{e.name || "Unnamed"} · {e.mobile}</span>
                <span className="text-brand-900/60">{e.productName || typeLabel(e.type)}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${e.status === "new" ? "bg-saffron-500/15 text-saffron-600" : "bg-brand-100 text-brand-800"}`}>{e.status}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <QuickLink to="/admin/products" title="Edit products and prices" text="Add, edit or remove products, change prices and variants, upload photos." />
        <QuickLink to="/admin/settings" title="Change contact details and WhatsApp" text="Update phone, email, WhatsApp number, homepage text and SEO." />
      </div>
    </>
  );
}

function typeLabel(t: Enquiry["type"]) {
  return { product: "Product", dealer: "Dealer", distributor: "Distributor", general: "General" }[t];
}

function Stat({ label, value, sub }: { label: string; value: number; sub?: string }) {
  return (
    <div className="card p-5">
      <p className="text-sm font-semibold text-brand-900/60">{label}</p>
      <p className="mt-1 font-display text-3xl font-extrabold text-brand-800">{value}</p>
      {sub && <p className="mt-1 text-xs text-brand-900/50">{sub}</p>}
    </div>
  );
}

function QuickLink({ to, title, text }: { to: string; title: string; text: string }) {
  return (
    <NavLink to={to} className="card block p-6 transition hover:-translate-y-0.5 hover:border-brand-400">
      <h3 className="font-bold text-brand-900">{title}</h3>
      <p className="mt-1 text-sm text-brand-900/70">{text}</p>
    </NavLink>
  );
}
