import type { Metadata } from "next";
import { DeskHeader } from "@/components/bits";
import { Flash } from "@/components/flash";
import { prisma } from "@/lib/db";
import { readQuery } from "@/lib/format";
import { deleteMedia, saveMedia } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Media" };

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const query = await readQuery(searchParams);
  const assets = await prisma.mediaAsset.findMany({ orderBy: { name: "asc" } });
  return (
    <div className="stack">
      <DeskHeader kicker="Site" title="Media register" />
      <Flash query={query} />
      <p>Paths already on the server. This desk does not upload files.</p>
      {assets.map((asset) => (
        <form key={asset.id} action={saveMedia} className="paper">
          <input type="hidden" name="id" value={asset.id} />
          <label className="field">
            <span>Name</span>
            <input name="name" defaultValue={asset.name} required />
          </label>
          <label className="field">
            <span>Path</span>
            <input name="path" defaultValue={asset.path} required />
          </label>
          <label className="field">
            <span>MIME</span>
            <input name="mime" defaultValue={asset.mime} />
          </label>
          <label className="field">
            <span>Note</span>
            <textarea name="note" defaultValue={asset.note} />
          </label>
          <button className="btn btn-coral" type="submit">
            Save row
          </button>
        </form>
      ))}
      {assets.map((asset) => (
        <form key={`${asset.id}-delete`} action={deleteMedia}>
          <input type="hidden" name="id" value={asset.id} />
          <button className="btn btn-danger" type="submit">
            Remove {asset.name}
          </button>
        </form>
      ))}
      <form action={saveMedia} className="paper">
        <h2>Register a path</h2>
        <label className="field">
          <span>Name</span>
          <input name="name" required />
        </label>
        <label className="field">
          <span>Path</span>
          <input name="path" placeholder="/pin.svg" required />
        </label>
        <label className="field">
          <span>MIME</span>
          <input name="mime" defaultValue="image/svg+xml" />
        </label>
        <label className="field">
          <span>Note</span>
          <input name="note" />
        </label>
        <button className="btn btn-coral" type="submit">
          Add row
        </button>
      </form>
    </div>
  );
}
