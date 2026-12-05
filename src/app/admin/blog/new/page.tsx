import type { Metadata } from "next";
import { DeskHeader } from "@/components/bits";
import { PostForm } from "@/components/forms";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "New post" };

export default async function NewPostPage() {
  const actor = await requirePermission("blog.write");
  return (
    <div className="stack">
      <DeskHeader kicker="Journal" title="New post" />
      <PostForm initial={{ id: "", title: "", slug: "", excerpt: "", content: "", authorName: actor.name, published: false }} />
    </div>
  );
}
