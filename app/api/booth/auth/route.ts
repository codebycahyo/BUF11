import { NextRequest, NextResponse } from "next/server";
import { getUniversity } from "@/data/universities";
import { isDatabaseConfigured } from "@/lib/db";
import {
  BOOTH_COOKIE_NAME,
  checkRateLimit,
  createBoothSessionToken,
  findUniversityByBoothPin,
  getClientIp,
  verifyBoothSessionToken,
} from "@/lib/security";
import { boothAuthSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(BOOTH_COOKIE_NAME)?.value;
  const slug = verifyBoothSessionToken(token);
  const uni = slug ? getUniversity(slug) : undefined;

  return NextResponse.json(
    {
      authenticated: Boolean(uni),
      university: uni
        ? {
            id: uni.id,
            slug: uni.slug,
            name: uni.name,
            category: uni.category,
            monogram: uni.monogram,
          }
        : null,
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

  const parsed = boothAuthSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "PIN tidak valid." },
      { status: 400 }
    );
  }

  try {
    const ip = getClientIp(req);
    const rate = await checkRateLimit({
      scope: "booth_head_auth",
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
    /* skip rate limit failure */
  }

  const matchedSlug = findUniversityByBoothPin(parsed.data.pin);
  const uni = matchedSlug ? getUniversity(matchedSlug) : undefined;
  if (!uni) {
    return NextResponse.json(
      { error: "PIN Kepala Booth tidak dikenali. Minta PIN resmi kampusmu ke panitia BUF #11." },
      { status: 401 }
    );
  }

  const sessionToken = createBoothSessionToken(uni.slug);
  const res = NextResponse.json(
    {
      authenticated: true,
      university: {
        id: uni.id,
        slug: uni.slug,
        name: uni.name,
        category: uni.category,
        monogram: uni.monogram,
      },
    },
    { headers: { "Cache-Control": "private, no-store" } }
  );

  res.cookies.set(BOOTH_COOKIE_NAME, sessionToken, {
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
  res.cookies.set(BOOTH_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
