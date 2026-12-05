"use client";

import Link from "next/link";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="wrap narrow" style={{ padding: "2rem 0" }}>
      <p className="kicker">Pin Line</p>
      <h1>This page did not open</h1>
      <p>The desk hit a problem while drawing this view. Pins already saved are still the rows in the file. This screen files no count and claims no result.</p>
      {error.digest ? <p className="muted">Reference {error.digest}</p> : null}
      <div className="cluster">
        <button className="btn btn-coral" type="button" onClick={() => reset()}>
          Try again
        </button>
        <Link className="btn btn-line" href="/">
          Home
        </Link>
      </div>
    </main>
  );
}
