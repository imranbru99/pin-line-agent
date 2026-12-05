"use client";

export function PrintButton() {
  return (
    <button type="button" className="btn btn-line no-print" onClick={() => window.print()}>
      Print
    </button>
  );
}
