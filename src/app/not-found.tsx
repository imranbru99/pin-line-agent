import Link from "next/link";
import { Logo } from "@/components/bits";

export default function NotFound() {
  return (
    <main id="main" className="wrap narrow" style={{ padding: "3rem 0" }}>
      <Logo />
      <p className="kicker">Missing</p>
      <h1>That card is not on the board</h1>
      <p>The page you asked for is not part of Pin Line. No pin was added, and the week count is unchanged.</p>
      <p className="cluster">
        <Link className="btn btn-coral" href="/">
          Back to the board
        </Link>
        <Link className="btn btn-line" href="/login">
          Sign in
        </Link>
      </p>
    </main>
  );
}
