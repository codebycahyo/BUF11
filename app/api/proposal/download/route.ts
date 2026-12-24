import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { verifyProposalToken } from "@/lib/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PROPOSAL_ALLOWLIST = {
  sponsorship: {
    filepath: path.join(process.cwd(), "public", "docs", "Proposal-Sponsorship-BUF11.pdf"),
    filename: "Proposal-Sponsorship-BUF11.pdf",
  },
  kampus: {
    filepath: path.join(process.cwd(), "public", "docs", "Proposal-Kampus-BUF11.pdf"),
    filename: "Proposal-Kampus-BUF11.pdf",
  },
} as const;

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  const proposalType = verifyProposalToken(token);

  if (!proposalType) {
    return NextResponse.json(
      {
        error:
          "Tautan unduhan tidak valid atau sudah kedaluwarsa. Silakan isi kembali formulir unduh proposal.",
      },
      { status: 403 }
    );
  }

  const target = PROPOSAL_ALLOWLIST[proposalType];
  try {
    const fileBuffer = await readFile(target.filepath);
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${target.filename}"`,
        "Content-Length": String(fileBuffer.byteLength),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "File proposal PDF belum tersedia di server." },
      { status: 404 }
    );
  }
}
