import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useSettings } from "../lib/data";
import { waLink } from "../lib/whatsapp";
import { DEFAULT_CATEGORIES } from "../lib/catalogue";
import { Logo } from "./Logo";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/products", label: "All Products" },
  { to: "/projects", label: "Projects" },
  { to: "/gallery", label: "Gallery" },
  { to: "/dealer", label: "Dealer Enquiry" },
  { to: "/contact", label: "Contact" },
];

export function Layout() {
  const settings = useSettings();
  const [open, setOpen] = useState(false);
  const wa = waLink(settings.whatsappNumber, "Hello Green India Power, I would like to know more about your solar products.");

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-brand-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3" aria-label="GREEN INDIA POWER home">
            <Logo src={settings.logoUrl} className="h-12 w-12" />
            <span className="hidden font-display text-lg font-extrabold tracking-tight text-brand-900 sm:block">
              GREEN INDIA <span className="text-saffron-500">POWER</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 xl:flex" aria-label="Main">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `rounded-full px-3 py-2 text-sm font-semibold transition ${
                    isActive ? "bg-brand-100 text-brand-800" : "text-brand-900/80 hover:bg-brand-50 hover:text-brand-700"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp hidden !py-2 text-sm md:inline-flex">
              WhatsApp Us
            </a>
            <button
              type="button"
              className="btn-ghost xl:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? "Close" : "Menu"}
            </button>
          </div>
        </div>

        {open && (
          <nav id="mobile-menu" className="border-t border-brand-100 bg-white xl:hidden" aria-label="Mobile">
            <div className="mx-auto grid max-w-7xl gap-1 px-4 py-4">
              {[...navItems, ...DEFAULT_CATEGORIES.map((c) => ({ to: `/category/${c.slug}`, label: c.name }))].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-2.5 font-semibold text-brand-900 hover:bg-brand-50"
                >
                  {item.label}
                </NavLink>
              ))}
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp mt-2">
                WhatsApp Us
              </a>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />

      <a
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with GREEN INDIA POWER on WhatsApp"
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition hover:scale-110"
      >
        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden="true">
          <path d="M19.1 4.9A9.9 9.9 0 0 0 12 2a10 10 0 0 0-8.6 14.9L2 22l5.2-1.4A10 10 0 1 0 19.1 4.9Zm-7.1 15.3a8.3 8.3 0 0 1-4.2-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.3 8.3 0 1 1 12 20.2Zm4.6-6.2c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.8 6.8 0 0 1-3.4-3c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
        </svg>
      </a>
    </div>
  );
}

function Footer() {
  const settings = useSettings();
  return (
    <footer className="bg-brand-900 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            <Logo src={settings.logoUrl} className="h-14 w-14 rounded-full bg-white p-1" />
            <div>
              <p className="font-display text-xl font-extrabold">{settings.businessName}</p>
              <p className="text-sm text-brand-200">{settings.tagline}</p>
            </div>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-brand-100/90">{settings.slogan}</p>
        </div>

        <div>
          <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-brand-200">Products</h2>
          <ul className="space-y-2 text-sm">
            {DEFAULT_CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link to={`/category/${c.slug}`} className="text-brand-100/90 hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-brand-200">Contact</h2>
          <ul className="space-y-2 text-sm text-brand-100/90">
            <li>
              <a href={`mailto:${settings.email}`} className="hover:text-white">{settings.email}</a>
            </li>
            <li>
              <a href={waLink(settings.whatsappNumber, "Hello GREEN INDIA POWER")} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                WhatsApp: {settings.phone}
              </a>
            </li>
            <li><Link to="/about" className="hover:text-white">About Us</Link></li>
            <li><Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-white">Terms and Conditions</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-brand-200 sm:flex-row sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} {settings.businessName}. All rights reserved.</p>
          <Link to="/admin" className="opacity-60 hover:opacity-100">Staff login</Link>
        </div>
      </div>
    </footer>
  );
}
