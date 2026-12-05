import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import AdminReportsPage from "./AdminReportsPage.tsx";
import { ErrorBoundary } from "./components/ErrorBoundary.tsx";
import { I18nProvider } from "./lib/i18n.tsx";
import "./index.css";

// Halaman admin sederhana di /admin. Tidak memakai router; cukup cek path.
const isAdminPath = window.location.pathname.replace(/\/+$/, "") === "/admin";

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <I18nProvider>
      {isAdminPath ? <AdminReportsPage /> : <App />}
    </I18nProvider>
  </ErrorBoundary>
);
