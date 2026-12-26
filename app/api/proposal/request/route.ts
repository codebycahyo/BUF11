import { after, NextRequest, NextResponse } from "next/server";
import { DatabaseNotConfiguredError, isDatabaseConfigured, withDb } from "@/lib/db";
import { syncToGoogleSheets } from "@/lib/google-sheets";
import {
  checkRateLimit,
  getClientIp,
  isBotTrapTriggered,
  signProposalToken,
} from "@/lib/security";
import { PROPOSAL_TYPES, proposalLeadSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Database pencatatan proposal belum terhubung. Tambahkan DATABASE_URL di pengaturan Vercel.",
      },
      { status: 503 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 });
  }

  const parsed = proposalLeadSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message || "Periksa kembali isian formulir proposal." },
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
      scope: "proposal",
      identifier: ip,
      limit: 3200,
      windowSeconds: 60,
      shards: 32,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Terlalu banyak permintaan dari jaringan Anda. Coba lagi sebentar." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const inserted = (await withDb((sql) =>
      sql`
        INSERT INTO buf_proposal_leads (
          full_name,
          organization,
          whatsapp,
          proposal_type,
          notes
        )
        VALUES (
          ${data.fullName},
          ${data.organization},
          ${data.whatsapp},
          ${data.proposalType},
          ${data.notes || null}
        )
        RETURNING id
      `
    )) as Array<{ id: string }>;

    const token = signProposalToken(data.proposalType);
    const meta =
      PROPOSAL_TYPES.find((p) => p.id === data.proposalType) ?? PROPOSAL_TYPES[0];

    after(() => syncToGoogleSheets({ reason: "proposal_baru" }).catch(() => {}));

    return NextResponse.json(
      {
        id: inserted[0]?.id ?? null,
        downloadUrl: `/api/proposal/download?token=${encodeURIComponent(token)}`,
        filename: meta.filename,
        proposalType: data.proposalType,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    return NextResponse.json(
      { error: "Gagal menyimpan data pemohon proposal. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
