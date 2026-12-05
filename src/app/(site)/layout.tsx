import { SiteFooter, SiteHeader } from "@/components/shells";
import { FALLBACK_BRAND, getSettings } from "@/lib/settings";
import { getSessionUser } from "@/server/session";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  let user = null;
  let supportEmail = FALLBACK_BRAND.supportEmail;
  try {
    const [session, brand] = await Promise.all([getSessionUser(), getSettings()]);
    user = session;
    supportEmail = brand.supportEmail;
  } catch {
    user = null;
  }
  return (
    <div className="site-shell">
      <SiteHeader user={user} />
      <div className="site-main">
        <main id="main">{children}</main>
      </div>
      <SiteFooter supportEmail={supportEmail} />
    </div>
  );
}
