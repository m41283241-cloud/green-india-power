import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { Products } from "./pages/Products";
import { ProductDetail } from "./pages/ProductDetail";
import { About, Contact, Dealer, Gallery, Legal, NotFound, Projects } from "./pages/OtherPages";

// The admin panel is loaded only when someone visits /admin, so the public site stays light.
const AdminRoutes = lazy(() => import("./admin/AdminRoutes"));

export default function App() {
  return (
    <Routes>
      {/* Public website */}
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="products" element={<Products />} />
        <Route path="category/:slug" element={<Products />} />
        <Route path="product/:slug" element={<ProductDetail />} />
        <Route path="projects" element={<Projects />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="dealer" element={<Dealer />} />
        <Route path="contact" element={<Contact />} />
        <Route path="privacy-policy" element={<Legal kind="privacy" />} />
        <Route path="terms" element={<Legal kind="terms" />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Private admin panel. Only the owner account can get past AdminGuard. */}
      <Route
        path="admin/*"
        element={
          <Suspense fallback={<p className="py-20 text-center text-brand-900/60" role="status">Loading admin…</p>}>
            <AdminRoutes />
          </Suspense>
        }
      />
    </Routes>
  );
}
