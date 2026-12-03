import { ZipArchive } from "archiver";
import { PassThrough } from "node:stream";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminFromSession } from "@/lib/admin/auth";
import { logAdminAction } from "@/lib/admin/audit";

/** Zips the selected entries' photos for download from the Reports page.
 * Buffered fully in memory rather than streamed — this is an admin
 * picking a handful of specific entries (see ReportsTable's checkboxes),
 * not a bulk export of every entry, so there's no need for streaming
 * complexity here. */
export async function POST(request: Request) {
  const admin = await getAdminFromSession();
  if (!admin) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const entryIds = Array.isArray(body?.entryIds) ? body.entryIds.filter((id: unknown) => typeof id === "string") : [];
  if (entryIds.length === 0) {
    return NextResponse.json({ error: "No entries selected" }, { status: 400 });
  }

  const entries = await prisma.entry.findMany({
    where: { id: { in: entryIds } },
    select: { id: true, petName: true, photoUrl: true },
  });

  const archive = new ZipArchive({ zlib: { level: 9 } });
  const passthrough = new PassThrough();
  archive.pipe(passthrough);
  const chunks: Buffer[] = [];
  passthrough.on("data", (chunk) => chunks.push(chunk));
  const finished = new Promise<void>((resolve, reject) => {
    passthrough.on("end", resolve);
    archive.on("error", reject);
  });

  const usedNames = new Set<string>();
  let successCount = 0;
  for (const entry of entries) {
    try {
      // photoUrl is relative under the local storage provider
      // (/uploads/...) and absolute under R2/Bunny — resolve against the
      // request's own origin so fetch() works either way.
      const absoluteUrl = new URL(entry.photoUrl, request.url);
      const res = await fetch(absoluteUrl);
      if (!res.ok) continue;
      const bytes = Buffer.from(await res.arrayBuffer());
      const extMatch = entry.photoUrl.match(/\.(\w+)(?:\?|$)/);
      const ext = extMatch ? extMatch[1] : "jpg";
      let name = `${entry.petName.replace(/[^a-z0-9]+/gi, "-")}.${ext}`;
      let suffix = 2;
      while (usedNames.has(name)) {
        name = `${entry.petName.replace(/[^a-z0-9]+/gi, "-")}-${suffix}.${ext}`;
        suffix += 1;
      }
      usedNames.add(name);
      archive.append(bytes, { name });
      successCount += 1;
    } catch {
      // One bad fetch (deleted storage object, transient network error)
      // shouldn't sink the whole download — skip it and keep going.
    }
  }

  await archive.finalize();
  await finished;

  if (successCount === 0) {
    return NextResponse.json({ error: "Couldn't fetch any of the selected photos" }, { status: 502 });
  }

  await logAdminAction({
    adminUserId: admin.id,
    adminEmail: admin.email,
    action: "REPORT_IMAGES_DOWNLOADED",
    detail: `${entries.length} entries`,
  });

  return new NextResponse(Buffer.concat(chunks), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="entry-photos-${new Date().toISOString().slice(0, 10)}.zip"`,
    },
  });
}
