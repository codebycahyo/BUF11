import { NextRequest, NextResponse } from "next/server";
import {
  BOOTH_ROTATE_SECONDS,
  PANITIA_COOKIE_NAME,
  PROJECTOR_COOKIE_NAME,
  getBoothTimeWindow,
  getBoothWindowSecondsRemaining,
  signLiveProjectorToken,
  verifyPanitiaSessionToken,
  verifyProjectorSessionToken,
} from "@/lib/security";
import { site } from "@/lib/site";
import { PROJECTOR_DAYS, type ProjectorDayId, sanitizePlainText } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAuthorized(req: NextRequest): boolean {
  return (
    verifyPanitiaSessionToken(req.cookies.get(PANITIA_COOKIE_NAME)?.value) ||
    verifyProjectorSessionToken(req.cookies.get(PROJECTOR_COOKIE_NAME)?.value)
  );
}

/**
 * Endpoint stateless (0 query database) untuk merotasi QR Proyektor setiap 60 detik.
 */
export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Sesi PJ Kelas tidak valid." }, { status: 401 });
  }

  const rawDay = (req.nextUrl.searchParams.get("day") || "hari-1").toLowerCase();
  const sessionDay: ProjectorDayId = PROJECTOR_DAYS.includes(rawDay as ProjectorDayId)
    ? (rawDay as ProjectorDayId)
    : "hari-1";
  const classLabel = sanitizePlainText(req.nextUrl.searchParams.get("kelas") || "").slice(0, 80);

  const nowMs = Date.now();
  const windowIndex = getBoothTimeWindow(nowMs);
  const liveToken = signLiveProjectorToken(sessionDay, classLabel, windowIndex);

  const urlParams = new URLSearchParams({
    sesi: sessionDay,
    pt: liveToken,
  });
  if (classLabel) {
    urlParams.set("kelas", classLabel);
  }

  return NextResponse.json(
    {
      sessionDay,
      classLabel,
      qrUrl: `${site.url}/presensi?${urlParams.toString()}`,
      windowIndex,
      secondsRemaining: getBoothWindowSecondsRemaining(nowMs),
      rotateSeconds: BOOTH_ROTATE_SECONDS,
    },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
