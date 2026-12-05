import type { Metadata } from "next";
import Link from "next/link";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Journal",
  description: "Notes from the Harbor Street board on lines, replacement pins, and the week file.",
};

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <article className="wrap narrow stack">
      <p className="kicker">Journal</p>
      <h1>Notes from the board</h1>
      {posts.map((post) => (
        <article key={post.id} className="paper">
          <p className="muted small">
            {formatDay(post.publishedAt)} · {post.authorName}
          </p>
          <h2>
            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
          </h2>
          <p>{post.excerpt}</p>
        </article>
      ))}
      {posts.length === 0 ? <p>No posts are published yet.</p> : null}
    </article>
  );
}
