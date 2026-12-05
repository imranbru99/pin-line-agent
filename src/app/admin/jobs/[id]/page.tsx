import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeskHeader } from "@/components/bits";
import { Flash } from "@/components/flash";
import { prisma } from "@/lib/db";
import { formatStamp, readQuery } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Job" };

export default async function JobPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("jobs.read");
  const { id } = await params;
  const query = await readQuery(searchParams);
  const job = await prisma.job.findUnique({ where: { id }, include: { createdBy: true } });
  if (!job) notFound();
  return (
    <div className="stack">
      <DeskHeader kicker="Jobs" title={job.type} />
      <Flash query={query} />
      <article className="paper">
        <p>Status: {job.status}</p>
        <p>Queued: {formatStamp(job.createdAt)}</p>
        <p>Attempts: {job.attempts}</p>
        <p>By: {job.createdBy?.name || "System"}</p>
        <p>Result: {job.result || "—"}</p>
        {job.lastError ? <p>Error: {job.lastError}</p> : null}
        <h2>Payload</h2>
        <pre>{job.payload}</pre>
      </article>
    </div>
  );
}
