import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Accessibility",
  description: "Keyboard access, contrast, the dark and light toggle, and the skip link on Pin Line.",
};

export default function AccessibilityPage() {
  return (
    <article className="wrap narrow stack prose">
      <p className="kicker">Access</p>
      <h1>Using the board without a mouse</h1>
      <p>
        Every page has a skip link to the main content. Forms use labels, and buttons name the action they take. Focus
        is a coral outline. The dark and light toggle stores your choice in this browser under the key pinline-theme
        and sets data-theme on the document before the page paints.
      </p>
      <p>
        Light mode is a coral pin on warm white cards. Dark mode keeps the pin coral and moves the cards to a warm
        brown, with lighter text. Body text is not set in images. The public SVGs have text alternatives in the media
        register.
      </p>
      <p>
        If you prefer less motion, the stylesheet turns off smooth scrolling. The desk tables scroll sideways on a
        narrow screen instead of squeezing the sentences. Print hides the navigation so a week page can go to paper.
      </p>
      <p>If a control is unreachable, write through the contact form and name the page. The studio reads that message in the admin desk.</p>
    </article>
  );
}
