import { NextRequest, NextResponse } from "next/server";
import { getUniversity } from "@/data/universities";
import {
  BOOTH_COOKIE_NAME,
  BOOTH_ROTATE_SECONDS,
  getBoothTimeWindow,
  getBoothWindowSecondsRemaining,
  signLiveBoothToken,
  verifyBoothSessionToken,
} from "@/lib/security";
import { site } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Endpoint stateless (0 query database) untuk menyegarkan QR dinamis setiap 60 detik.
 */
export async function GET(req: NextRequest) {
  const token = req.cookies.get(BOOTH_COOKIE_NAME)?.value;
  const slug = verifyBoothSessionToken(token);
  const uni = slug ? getUniversity(slug) : undefined;

  if (!uni) {
    return NextResponse.json({ error: "Sesi kepala booth tidak valid." }, { status: 401 });
  }

  const nowMs = Date.now();
  const windowIndex = getBoothTimeWindow(nowMs);
  const liveToken = signLiveBoothToken(uni.slug, windowIndex);

  return NextResponse.json(
    {
      slug: uni.slug,
      name: uni.name,
      qrUrl: `${site.url}/directory/${uni.slug}?booth=${liveToken}`,
      windowIndex,
      secondsRemaining: getBoothWindowSecondsRemaining(nowMs),
      rotateSeconds: BOOTH_ROTATE_SECONDS,
    },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
