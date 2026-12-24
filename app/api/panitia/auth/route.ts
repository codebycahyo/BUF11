import { NextRequest, NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import {
  PANITIA_COOKIE_NAME,
  checkRateLimit,
  createPanitiaSessionToken,
  getClientIp,
  isPanitiaConfigured,
  verifyPanitiaPin,
  verifyPanitiaSessionToken,
} from "@/lib/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(PANITIA_COOKIE_NAME)?.value;
  return NextResponse.json({
    authenticated: verifyPanitiaSessionToken(token),
    pinConfigured: isPanitiaConfigured(),
    dbConfigured: isDatabaseConfigured(),
  });
}

export async function POST(req: NextRequest) {
  if (!isPanitiaConfigured()) {
    return NextResponse.json(
      { error: "PANITIA_PIN belum disetel di environment server (minimal 6 karakter)." },
      { status: 503 }
    );
  }

  let body: { pin?: unknown };
  try {
    body = (await req.json()) as { pin?: unknown };
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const pin = typeof body.pin === "string" ? body.pin : "";
  if (!pin || pin.length > 64) {
    return NextResponse.json({ error: "PIN wajib diisi." }, { status: 400 });
  }

  const ip = getClientIp(req);
  const rate = await checkRateLimit({
    scope: "panitia_auth",
    identifier: ip,
    limit: 25,
    windowSeconds: 900,
  });

  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan PIN salah. Tunggu 15 menit lalu coba lagi." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  if (!verifyPanitiaPin(pin)) {
    return NextResponse.json({ error: "PIN panitia tidak sesuai." }, { status: 401 });
  }

  const sessionToken = createPanitiaSessionToken();
  if (!sessionToken) {
    return NextResponse.json({ error: "Gagal membuat sesi panitia." }, { status: 500 });
  }

  const res = NextResponse.json({ authenticated: true });
  res.cookies.set(PANITIA_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set(PANITIA_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
