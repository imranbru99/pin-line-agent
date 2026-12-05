import type { Metadata } from "next";
import { ContactForm } from "@/components/forms";
import { Flash } from "@/components/flash";
import { readQuery } from "@/lib/format";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Contact",
  description: "Write to the Harbor Street board. Messages stay in the desk. Nothing is emailed.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [query, brand] = await Promise.all([readQuery(searchParams), getSettings()]);
  return (
    <article className="wrap narrow stack">
      <p className="kicker">Contact</p>
      <h1>Write to {brand.studioName}</h1>
      <p>
        Studio mail on the sign is {brand.supportEmail}. This form stores the message in the database for the admin
        desk. It does not send email. Software questions can also go to Imran Ahmed at me@imrandev.bd.
      </p>
      <Flash query={query} />
      <ContactForm />
    </article>
  );
}
