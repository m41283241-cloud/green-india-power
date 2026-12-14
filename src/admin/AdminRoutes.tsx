import { Route, Routes } from "react-router-dom";
import { AdminGuard, AdminLogin } from "./AdminAuth";
import { AdminLayout, Dashboard } from "./AdminLayout";
import { ProductsAdmin } from "./ProductsAdmin";
import { ContentAdmin } from "./ContentAdmin";
import { EnquiriesAdmin } from "./EnquiriesAdmin";
import { SettingsAdmin } from "./SettingsAdmin";

/** All /admin routes. Only the owner account with a verified email can use them. */
export default function AdminRoutes() {
  return (
    <Routes>
      <Route path="login" element={<AdminLogin />} />
      <Route
        element={
          <AdminGuard>
            <AdminLayout />
          </AdminGuard>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="products" element={<ProductsAdmin />} />
        <Route path="content" element={<ContentAdmin />} />
        <Route path="enquiries" element={<EnquiriesAdmin />} />
        <Route path="settings" element={<SettingsAdmin />} />
      </Route>
    </Routes>
  );
}
