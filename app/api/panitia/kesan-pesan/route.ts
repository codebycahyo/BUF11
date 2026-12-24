import { NextRequest, NextResponse } from "next/server";
import { isDatabaseConfigured, withDb } from "@/lib/db";
import { PANITIA_COOKIE_NAME, verifyPanitiaSessionToken } from "@/lib/security";
import {
  panitiaGuestbookToggleSchema,
  positiveIdSchema,
  sanitizePlainText,
} from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAuthorized(req: NextRequest): boolean {
  const token = req.cookies.get(PANITIA_COOKIE_NAME)?.value;
  return verifyPanitiaSessionToken(token);
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Sesi panitia tidak valid." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database belum terhubung." }, { status: 503 });
  }

  const qRaw = sanitizePlainText(req.nextUrl.searchParams.get("q") || "").slice(0, 80);
  const statusFilter = req.nextUrl.searchParams.get("status") || "all";
  const qPattern = `%${qRaw}%`;

  try {
    const rows = await withDb(
      async (sql) =>
        (await sql`
          SELECT id, rating, message, is_featured, created_at
          FROM buf_guestbook
          WHERE
            (${qRaw === ""} OR message ILIKE ${qPattern})
            AND (
              ${statusFilter === "all"}
              OR (${statusFilter === "featured"} AND is_featured = TRUE)
              OR (${statusFilter === "hidden"} AND is_featured = FALSE)
            )
          ORDER BY created_at DESC
          LIMIT 250
        `) as Array<{
          id: string;
          rating: number;
          message: string;
          is_featured: boolean;
          created_at: string;
        }>
    );

    return NextResponse.json(
      { items: rows },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat daftar kesan & pesan." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Sesi panitia tidak valid." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database belum terhubung." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const parsed = panitiaGuestbookToggleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "ID pesan tidak valid." },
      { status: 400 }
    );
  }

  const targetId = String(parsed.data.id);
  const { isFeatured } = parsed.data;

  try {
    const updated = await withDb(
      async (sql) =>
        (await sql`
          UPDATE buf_guestbook
          SET is_featured = ${isFeatured}
          WHERE id = ${targetId}::BIGINT
          RETURNING id, full_name, is_featured
        `) as Array<{ id: string; full_name: string; is_featured: boolean }>
    );

    if (updated.length === 0) {
      return NextResponse.json({ error: "Pesan tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ record: updated[0] });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui status tampil pesan." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Sesi panitia tidak valid." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database belum terhubung." }, { status: 503 });
  }

  let rawId: unknown = req.nextUrl.searchParams.get("id");
  if (rawId === null) {
    try {
      const body = (await req.json()) as { id?: unknown };
      rawId = body.id;
    } catch {
      return NextResponse.json({ error: "ID pesan tidak valid." }, { status: 400 });
    }
  }

  const parsed = positiveIdSchema.safeParse(rawId);
  if (!parsed.success) {
    return NextResponse.json({ error: "ID pesan tidak valid." }, { status: 400 });
  }

  const targetId = String(parsed.data);

  try {
    const deleted = await withDb(
      async (sql) =>
        (await sql`
          DELETE FROM buf_guestbook
          WHERE id = ${targetId}::BIGINT
          RETURNING id
        `) as Array<{ id: string }>
    );

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Pesan tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ deletedId: deleted[0].id });
  } catch {
    return NextResponse.json({ error: "Gagal menghapus pesan." }, { status: 500 });
  }
}
