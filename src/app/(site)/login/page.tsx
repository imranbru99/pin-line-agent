import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/forms";
import { safeNext } from "@/lib/validators";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to the Pin Line desk.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const nextPath = safeNext(typeof params.next === "string" ? params.next : "/dashboard");
  return (
    <article className="wrap narrow stack">
      <p className="kicker">Sign in</p>
      <h1>Open your desk</h1>
      <p>
        Members pin lines. Staff may add lines. Admins also edit roles and can delete users. New here?{" "}
        <Link href="/register">Create a member desk</Link>.
      </p>
      <LoginForm nextPath={nextPath} />
    </article>
  );
}
