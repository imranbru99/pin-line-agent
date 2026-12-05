import Link from "next/link";
import { BoundaryNote, Logo } from "@/components/bits";
import { ThemeToggle } from "@/components/theme-toggle";
import { BOUNDARY } from "@/lib/copy";
import { filedLabel } from "@/lib/format";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";
import { logout } from "@/server/auth-actions";

const PUBLIC = [
  ["/about", "About"],
  ["/board", "Board"],
  ["/shelf", "Shelf"],
  ["/day", "One day"],
  ["/features", "Features"],
  ["/pricing", "Pricing"],
  ["/blog", "Journal"],
  ["/faq", "FAQ"],
  ["/contact", "Contact"],
] as const;

export function SiteHeader({ user }: { user: SessionUser | null }) {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Logo />
        <nav className="site-nav" aria-label="Public">
          {PUBLIC.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="bar-actions">
          <ThemeToggle />
          {user ? (
            <Link className="btn btn-coral" href="/dashboard">
              Open the desk
            </Link>
          ) : (
            <Link className="btn btn-coral" href="/login">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ supportEmail }: { supportEmail: string }) {
  return (
    <footer className="site-footer">
      <div className="footer-row">
        <p style={{ maxWidth: "42rem", margin: 0 }}>
          {BOUNDARY} Software contact: Imran Ahmed, <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>. Studio mail:{" "}
          {supportEmail}.
        </p>
        <nav className="footer-links" aria-label="Footer">
          <Link href="/written">Written lines</Link>
          <Link href="/boundaries">Boundaries</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/accessibility">Access</Link>
          <a href="https://github.com/imranbru99">GitHub</a>
        </nav>
      </div>
    </footer>
  );
}

const DESK = [
  ["/dashboard", "Dashboard"],
  ["/lines", "Lines"],
  ["/lines/new", "Add a line"],
  ["/pins", "Pins"],
  ["/pins/new", "Pin a line"],
  ["/week", "This week"],
  ["/calendar", "Calendar"],
  ["/export", "CSV"],
  ["/guide", "Guide"],
  ["/notifications", "Notices"],
  ["/profile", "Profile"],
  ["/settings", "Preferences"],
] as const;

const ADMIN = [
  ["/admin", "Overview"],
  ["/admin/users", "People"],
  ["/admin/roles", "Roles"],
  ["/admin/permissions", "Permissions"],
  ["/admin/lines", "Lines"],
  ["/admin/pins", "Pins"],
  ["/admin/counts", "Week counts"],
  ["/admin/jobs", "Jobs"],
  ["/admin/blog", "Journal"],
  ["/admin/contacts", "Messages"],
  ["/admin/notifications", "Notices"],
  ["/admin/audit", "Audit"],
  ["/admin/settings", "Settings"],
  ["/admin/pricing", "Pricing"],
  ["/admin/testimonials", "Quotes"],
  ["/admin/charts", "Charts"],
  ["/admin/media", "Media"],
  ["/admin/export", "CSV"],
] as const;

function activeHref(path: string, links: readonly (readonly [string, string])[]) {
  return links
    .filter(([href]) => path === href || (href !== "/admin" && href !== "/dashboard" && path.startsWith(`${href}/`)))
    .sort((a, b) => b[0].length - a[0].length)[0]?.[0];
}

export function DeskShell({
  user,
  path,
  filed,
  children,
}: {
  user: SessionUser;
  path: string;
  filed: number | null;
  children: React.ReactNode;
}) {
  const links = DESK.filter(([href]) => href !== "/lines/new" || can(user, "lines.write"));
  const current = activeHref(path, links);
  return (
    <div className="desk">
      <aside className="spine">
        <Logo />
        <p style={{ margin: "0.8rem 0 0" }}>{user.name}</p>
        <p className="small" style={{ margin: 0 }}>
          {user.role === "USER" ? "Member" : user.role}
        </p>
        <p className="small" style={{ margin: "0.4rem 0 0" }}>
          Filed this week: {filedLabel(filed)}
        </p>
        <nav aria-label="Desk">
          {links.map(([href, label]) => (
            <Link key={href} className="nav-link" href={href} aria-current={current === href ? "page" : undefined}>
              {label}
            </Link>
          ))}
          {user.role !== "USER" ? (
            <Link className="nav-link" href="/admin">
              Admin desk
            </Link>
          ) : null}
        </nav>
        <form action={logout} style={{ marginTop: "0.8rem" }}>
          <button className="btn btn-ghost" type="submit">
            Sign out
          </button>
        </form>
      </aside>
      <div className="desk-main">
        <div className="cluster no-print" style={{ justifyContent: "flex-end" }}>
          <ThemeToggle />
        </div>
        <main id="main">{children}</main>
        <BoundaryNote text={BOUNDARY} />
      </div>
    </div>
  );
}

export function AdminShell({ user, path, children }: { user: SessionUser; path: string; children: React.ReactNode }) {
  const current = activeHref(path, ADMIN);
  return (
    <div className="desk">
      <aside className="spine">
        <Logo />
        <p style={{ margin: "0.8rem 0 0" }}>{user.name}</p>
        <p className="small" style={{ margin: 0 }}>
          {user.role} desk
        </p>
        <nav aria-label="Admin">
          {ADMIN.map(([href, label]) => (
            <Link key={href} className="nav-link" href={href} aria-current={current === href ? "page" : undefined}>
              {label}
            </Link>
          ))}
          <Link className="nav-link" href="/dashboard">
            Member desk
          </Link>
        </nav>
        <form action={logout} style={{ marginTop: "0.8rem" }}>
          <button className="btn btn-ghost" type="submit">
            Sign out
          </button>
        </form>
      </aside>
      <div className="desk-main">
        <div className="cluster no-print" style={{ justifyContent: "flex-end" }}>
          <ThemeToggle />
        </div>
        <main id="main">{children}</main>
      </div>
    </div>
  );
}
