import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/bits";

export const metadata: Metadata = { title: "Server error" };

export default function ServerErrorPage() {
  return (
    <main id="main" className="wrap narrow" style={{ padding: "3rem 0" }}>
      <Logo />
      <p className="kicker">Server</p>
      <h1>The desk could not complete that request</h1>
      <p>
        Something on the server stopped this view. Refresh, or return home. PIN_COUNT does not run from this page, and
        no pin is replaced here.
      </p>
      <p className="cluster">
        <Link className="btn btn-coral" href="/">
          Home
        </Link>
        <Link className="btn btn-line" href="/contact">
          Contact the studio
        </Link>
      </p>
    </main>
  );
}
