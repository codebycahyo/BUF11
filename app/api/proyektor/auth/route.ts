import { NextRequest, NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import {
  PANITIA_COOKIE_NAME,
  PROJECTOR_COOKIE_NAME,
  checkRateLimit,
  createProjectorSessionToken,
  getClientIp,
  verifyPanitiaSessionToken,
  verifyProjectorPin,
  verifyProjectorSessionToken,
} from "@/lib/security";
import { projectorAuthSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function resolveProjectorAuth(req: NextRequest): "panitia" | "pj_kelas" | null {
  if (verifyPanitiaSessionToken(req.cookies.get(PANITIA_COOKIE_NAME)?.value)) {
    return "panitia";
  }
  if (verifyProjectorSessionToken(req.cookies.get(PROJECTOR_COOKIE_NAME)?.value)) {
    return "pj_kelas";
  }
  return null;
}

export async function GET(req: NextRequest) {
  const role = resolveProjectorAuth(req);
  return NextResponse.json(
    {
      authenticated: role !== null,
      role,
      dbConfigured: isDatabaseConfigured(),
    },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const parsed = projectorAuthSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "PIN tidak valid." },
      { status: 400 }
    );
  }

  try {
    const ip = getClientIp(req);
    const rate = await checkRateLimit({
      scope: "projector_auth",
      identifier: ip,
      limit: 60,
      windowSeconds: 300,
      shards: 4,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Terlalu banyak percobaan login. Tunggu ${rate.retryAfterSeconds} detik.` },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }
  } catch {
    /* ignore rate limit error */
  }

  if (!verifyProjectorPin(parsed.data.pin)) {
    return NextResponse.json(
      { error: "PIN PJ Kelas salah. Minta PIN resmi proyektor dari panitia BUF #11." },
      { status: 401 }
    );
  }

  const token = createProjectorSessionToken();
  const res = NextResponse.json(
    { authenticated: true, role: "pj_kelas" },
    { headers: { "Cache-Control": "private, no-store" } }
  );

  res.cookies.set(PROJECTOR_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 14,
  });

  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set(PROJECTOR_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
