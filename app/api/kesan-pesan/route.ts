import { NextRequest, NextResponse } from "next/server";
import { DatabaseNotConfiguredError, isDatabaseConfigured, withDb } from "@/lib/db";
import {
  buildGuestbookDedupeKey,
  checkRateLimit,
  getClientIp,
  isBotTrapTriggered,
} from "@/lib/security";
import { guestbookSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Mengembalikan hanya pesan pilihan (is_featured = TRUE) secara ANONIM:
 * kolom full_name dan origin TIDAK pernah diseleksi/dikirim ke endpoint publik.
 */
export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ configured: false, items: [] });
  }

  try {
    const rows = await withDb(
      async (sql) =>
        (await sql`
          SELECT id, role, rating, message, created_at
          FROM buf_guestbook
          WHERE is_featured = TRUE
          ORDER BY created_at DESC
          LIMIT 60
        `) as Array<{
          id: string;
          role: string;
          rating: number;
          message: string;
          created_at: string;
        }>
    );

    const items = rows.map((row) => ({
      id: row.id,
      role: row.role,
      rating: row.rating,
      message: row.message,
      createdAt: row.created_at,
    }));

    return NextResponse.json(
      { configured: true, items },
      {
        headers: {
          "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30",
        },
      }
    );
  } catch {
    return NextResponse.json({ configured: true, items: [] }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Database kesan & pesan belum terhubung. Tambahkan DATABASE_URL di pengaturan Vercel.",
      },
      { status: 503 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Format data permintaan tidak valid." }, { status: 400 });
  }

  const parsed = guestbookSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message || "Periksa kembali isian kesan dan pesan." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (isBotTrapTriggered(data.companyWebsite, data.formOpenedAt)) {
    return NextResponse.json(
      { error: "Permintaan terdeteksi tidak wajar. Muat ulang halaman lalu coba lagi." },
      { status: 400 }
    );
  }

  try {
    const ip = getClientIp(req);
    const rate = await checkRateLimit({
      scope: "kesan_pesan",
      identifier: ip,
      limit: 300,
      windowSeconds: 60,
      shards: 12,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Lalu lintas sedang padat. Tunggu beberapa detik lalu coba lagi." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const dedupeKey = buildGuestbookDedupeKey(data.fullName, data.message);

    const inserted = await withDb(
      async (sql) =>
        (await sql`
          INSERT INTO buf_guestbook (
            full_name,
            origin,
            role,
            rating,
            message,
            is_featured,
            dedupe_key
          )
          VALUES (
            ${data.fullName},
            ${data.origin},
            ${data.role},
            ${data.rating},
            ${data.message},
            FALSE,
            ${dedupeKey}
          )
          ON CONFLICT (dedupe_key) DO NOTHING
          RETURNING id, created_at
        `) as Array<{ id: string; created_at: string }>
    );

    if (inserted.length === 0) {
      return NextResponse.json(
        { error: "Kesan dan pesan yang sama sudah tersimpan untuk panitia." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        saved: true,
        id: inserted[0].id,
        createdAt: inserted[0].created_at,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    return NextResponse.json(
      { error: "Gagal menyimpan kesan & pesan. Silakan coba sebentar lagi." },
      { status: 500 }
    );
  }
}
