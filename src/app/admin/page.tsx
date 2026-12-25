import type { Metadata } from "next";
import { AdminApp } from "@/components/AdminApp";
import { isAdminRequest, resolveAdminPasscode } from "@/lib/auth";
import { getSettings, listProducts } from "@/lib/storage";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authed = await isAdminRequest();
  const { passcode, usingDevFallback } = resolveAdminPasscode();

  if (!authed) {
    return (
      <main id="main" className="wrap section">
        <p className="eyebrow">Studio</p>
        <h1>Admin</h1>
        <p className="muted">
          Open <code>/admin</code> and sign in with the studio passcode. Shoppers do not need an
          account.
        </p>
        {!passcode ? (
          <p className="note">ADMIN_PASSCODE is not set, so admin sign-in is disabled in production.</p>
        ) : (
          <form className="panel stack" method="post" action="/api/admin/login" style={{ maxWidth: 420 }}>
            <label>
              Passcode
              <input type="password" name="passcode" required autoComplete="current-password" />
            </label>
            {usingDevFallback ? (
              <p className="note">
                Development fallback passcode is active. Set ADMIN_PASSCODE in production.
              </p>
            ) : null}
            <button className="btn btn-amber" type="submit">
              Sign in
            </button>
          </form>
        )}
      </main>
    );
  }

  const [products, settings] = await Promise.all([
    listProducts({ includeInactive: true }),
    getSettings(),
  ]);
  return <AdminApp initialProducts={products} initialSettings={settings} />;
}
