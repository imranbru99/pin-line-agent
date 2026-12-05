import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "@/components/forms";

export const metadata: Metadata = {
  title: "Register",
  description: "Create a Pin Line member desk. Registration opens a USER account.",
};

export default function RegisterPage() {
  return (
    <article className="wrap narrow stack">
      <p className="kicker">Register</p>
      <h1>Create a member desk</h1>
      <p>
        Registration always creates a member. Staff and admin accounts are added from the admin desk. Already have a
        desk? <Link href="/login">Sign in</Link>.
      </p>
      <RegisterForm />
    </article>
  );
}
