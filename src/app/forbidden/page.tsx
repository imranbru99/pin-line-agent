import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/bits";

export const metadata: Metadata = { title: "Closed" };

export default function ForbiddenPage() {
  return (
    <main id="main" className="wrap narrow" style={{ padding: "3rem 0" }}>
      <Logo />
      <p className="kicker">Closed</p>
      <h1>This desk is closed to your role</h1>
      <p>
        Members pin their own days. Staff may add lines and run PIN_COUNT. Staff cannot edit roles or delete users. If
        you reached this page, the server refused the action.
      </p>
      <p className="cluster">
        <Link className="btn btn-coral" href="/dashboard">
          Back to your desk
        </Link>
        <Link className="btn btn-line" href="/">
          Home
        </Link>
      </p>
    </main>
  );
}
