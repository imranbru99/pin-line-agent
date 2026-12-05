import Link from "next/link";
import type { ReactNode } from "react";

export function Logo() {
  return (
    <Link href="/" className="logo">
      <span className="pin-mark" aria-hidden="true" />
      Pin Line
    </Link>
  );
}

export function BoundaryNote({ text }: { text: string }) {
  return <p className="boundary">{text}</p>;
}

export function LineCard({ text, href, meta }: { text: string; href?: string; meta?: string }) {
  const inner = (
    <>
      <p className="pin-text">{text}</p>
      {meta ? <p className="muted small">{meta}</p> : null}
    </>
  );
  if (href) {
    return (
      <Link className="pin-card" href={href}>
        {inner}
      </Link>
    );
  }
  return <article className="pin-card">{inner}</article>;
}

export function Stat({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="stat">
      <p className="muted small" style={{ margin: 0 }}>
        {label}
      </p>
      <p className="stat-num">{value}</p>
      {hint ? (
        <p className="small muted" style={{ margin: 0 }}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function DeskHeader({ kicker, title, action }: { kicker: string; title: string; action?: ReactNode }) {
  return (
    <div className="split">
      <div>
        <p className="kicker">{kicker}</p>
        <h1>{title}</h1>
      </div>
      {action}
    </div>
  );
}
