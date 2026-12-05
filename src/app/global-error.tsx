"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "Georgia, serif", background: "#f6efe8", color: "#2c211c" }}>
        <main id="main" style={{ maxWidth: 640, margin: "0 auto", padding: "3rem 1rem" }}>
          <p style={{ letterSpacing: "0.14em", textTransform: "uppercase", color: "#e06a56" }}>Pin Line</p>
          <h1>The board could not finish this page</h1>
          <p>The app failed before the desk could draw. Try again. This screen does not change your week count.</p>
          <button
            type="button"
            onClick={() => reset()}
            style={{ borderRadius: 999, padding: "0.5rem 1rem", background: "#e06a56", color: "#fff8f5", border: 0 }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
