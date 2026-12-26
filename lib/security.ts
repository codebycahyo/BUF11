import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";
import { universities } from "@/data/universities";
import { isDatabaseConfigured, withDb } from "@/lib/db";
import type { ProposalTypeId } from "@/lib/validation";

const PASS_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const PANITIA_COOKIE_NAME = "buf_panitia_session";
export const BOOTH_COOKIE_NAME = "buf_booth_session";
export const PROJECTOR_COOKIE_NAME = "buf_proyektor_session";
export const DEVICE_COOKIE_NAME = "buf_device_id";
export const BOOTH_ROTATE_SECONDS = 60;

function sha256(input: string): Buffer {
  return createHash("sha256").update(input, "utf8").digest();
}

function getPanitiaPin(): string | null {
  const pin = process.env.PANITIA_PIN?.trim();
  return pin && pin.length >= 6 ? pin : null;
}

function getSessionSecret(): string | null {
  const explicit = process.env.PANITIA_SESSION_SECRET?.trim();
  if (explicit && explicit.length >= 16) return explicit;
  const pin = getPanitiaPin();
  if (!pin) return null;
  return createHash("sha256").update(`buf11-session-derived:${pin}`).digest("hex");
}

function getProposalSigningSecret(): string {
  const explicit =
    process.env.PROPOSAL_SIGNING_SECRET?.trim() ||
    process.env.PANITIA_SESSION_SECRET?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    "buf11-ephemeral-proposal-secret";
  return createHash("sha256").update(`buf11-proposal:${explicit}`).digest("hex");
}

export function isPanitiaConfigured(): boolean {
  return getPanitiaPin() !== null;
}

export function verifyPanitiaPin(candidate: string): boolean {
  const expected = getPanitiaPin();
  if (!expected || !candidate) return false;
  const left = sha256(candidate.trim());
  const right = sha256(expected);
  return timingSafeEqual(left, right);
}

export function createPanitiaSessionToken(ttlSeconds = 60 * 60 * 12): string | null {
  const secret = getSessionSecret();
  if (!secret) return null;
  const payload = Buffer.from(
    JSON.stringify({
      role: "panitia",
      exp: Math.floor(Date.now() / 1000) + ttlSeconds,
    })
  ).toString("base64url");
  const sig = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyPanitiaSessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const secret = getSessionSecret();
  if (!secret) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = createHmac("sha256", secret).update(payload).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      role?: string;
      exp?: number;
    };
    if (parsed.role !== "panitia" || typeof parsed.exp !== "number") return false;
    return parsed.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export function signProposalToken(
  proposalType: ProposalTypeId,
  ttlSeconds = 60 * 15
): string {
  const secret = getProposalSigningSecret();
  const payload = Buffer.from(
    JSON.stringify({
      type: proposalType,
      exp: Math.floor(Date.now() / 1000) + ttlSeconds,
    })
  ).toString("base64url");
  const sig = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyProposalToken(token: string | null): ProposalTypeId | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const secret = getProposalSigningSecret();
  const expectedSig = createHmac("sha256", secret).update(payload).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      type?: string;
      exp?: number;
    };
    if (parsed.type !== "sponsorship" && parsed.type !== "kampus") return null;
    if (typeof parsed.exp !== "number" || parsed.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed.type;
  } catch {
    return null;
  }
}

function getBoothSecret(): string {
  const base =
    process.env.PROPOSAL_SIGNING_SECRET?.trim() ||
    process.env.PANITIA_SESSION_SECRET?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    "buf11-booth-fallback-secret";
  return createHash("sha256").update(`buf11-booth-key:${base}`).digest("hex");
}

export function getBoothTimeWindow(nowMs = Date.now()): number {
  return Math.floor(nowMs / (BOOTH_ROTATE_SECONDS * 1000));
}

export function getBoothWindowSecondsRemaining(nowMs = Date.now()): number {
  const secInWindow = Math.floor(nowMs / 1000) % BOOTH_ROTATE_SECONDS;
  return BOOTH_ROTATE_SECONDS - secInWindow;
}

function signWindowedHmac(subject: string, windowIndex: number): string {
  return createHmac("sha256", getBoothSecret())
    .update(`${subject}:${windowIndex}`)
    .digest("hex")
    .slice(0, 12);
}

function verifyWindowedToken(
  subject: string,
  candidate: string,
  nowMs = Date.now()
): { valid: boolean; expired: boolean } {
  const match = /^([0-9a-z]{4,10})-([a-f0-9]{12})$/i.exec(candidate.trim());
  if (!match) return { valid: false, expired: false };

  const windowIndex = Number.parseInt(match[1], 36);
  const candidateHmac = match[2].toLowerCase();
  if (!Number.isFinite(windowIndex) || windowIndex <= 0) {
    return { valid: false, expired: false };
  }

  const expectedHmac = Buffer.from(signWindowedHmac(subject, windowIndex), "utf8");
  const actualHmac = Buffer.from(candidateHmac, "utf8");
  const hmacValid =
    expectedHmac.length === actualHmac.length && timingSafeEqual(expectedHmac, actualHmac);

  if (!hmacValid) return { valid: false, expired: false };

  const currentWindow = getBoothTimeWindow(nowMs);
  if (windowIndex === currentWindow || windowIndex === currentWindow - 1) {
    return { valid: true, expired: false };
  }

  return { valid: false, expired: windowIndex < currentWindow - 1 };
}

export function signLiveBoothToken(slug: string, windowIndex = getBoothTimeWindow()): string {
  const subject = `booth-live:${slug.toLowerCase()}`;
  return `${windowIndex.toString(36)}-${signWindowedHmac(subject, windowIndex)}`;
}

export function verifyLiveBoothToken(
  slug: string,
  candidate: string,
  nowMs = Date.now()
): { valid: boolean; expired: boolean } {
  return verifyWindowedToken(`booth-live:${slug.toLowerCase()}`, candidate, nowMs);
}

function projectorTokenSubject(sessionDay: string, classLabel: string): string {
  return `projector-live:${sessionDay.toLowerCase()}:${classLabel.trim().toLowerCase()}`;
}

export function signLiveProjectorToken(
  sessionDay: string,
  classLabel = "",
  windowIndex = getBoothTimeWindow()
): string {
  const subject = projectorTokenSubject(sessionDay, classLabel);
  return `${windowIndex.toString(36)}-${signWindowedHmac(subject, windowIndex)}`;
}

export function verifyLiveProjectorToken(
  sessionDay: string,
  classLabel: string,
  candidate: string,
  nowMs = Date.now()
): { valid: boolean; expired: boolean } {
  return verifyWindowedToken(projectorTokenSubject(sessionDay, classLabel), candidate, nowMs);
}

export function deriveProjectorPin(): string {
  const explicit = process.env.PJ_KELAS_PIN?.trim().toUpperCase();
  if (explicit && explicit.length >= 6) return explicit;
  const digest = createHmac("sha256", getBoothSecret())
    .update("buf11-pj-kelas-pin")
    .digest();
  let code = "PJ-";
  for (let i = 0; i < 6; i += 1) {
    code += PASS_ALPHABET[digest[i] % PASS_ALPHABET.length];
  }
  return code;
}

export function verifyProjectorPin(candidate: string): boolean {
  const trimmed = candidate.trim().toUpperCase();
  if (!trimmed) return false;
  const expected = sha256(deriveProjectorPin());
  const actual = sha256(trimmed);
  return timingSafeEqual(actual, expected);
}

export function createProjectorSessionToken(ttlSeconds = 60 * 60 * 14): string {
  const secret = getSessionSecret() || getBoothSecret();
  const payload = Buffer.from(
    JSON.stringify({
      role: "pj_kelas",
      exp: Math.floor(Date.now() / 1000) + ttlSeconds,
    })
  ).toString("base64url");
  const sig = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyProjectorSessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const secret = getSessionSecret() || getBoothSecret();

  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = createHmac("sha256", secret).update(payload).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      role?: string;
      exp?: number;
    };
    if (parsed.role !== "pj_kelas" || typeof parsed.exp !== "number") return false;
    return parsed.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export function deriveBoothPin(slug: string): string {
  const digest = createHmac("sha256", getBoothSecret())
    .update(`booth-pin:${slug.toLowerCase()}`)
    .digest();
  let code = "BTH-";
  for (let i = 0; i < 6; i += 1) {
    code += PASS_ALPHABET[digest[i] % PASS_ALPHABET.length];
  }
  return code;
}

export function findUniversityByBoothPin(candidate: string): string | null {
  const normalized = candidate.trim().toUpperCase();
  if (!normalized) return null;
  const candidateHash = sha256(normalized);

  let matchedSlug: string | null = null;
  for (const uni of universities) {
    const expectedHash = sha256(deriveBoothPin(uni.slug));
    if (timingSafeEqual(candidateHash, expectedHash)) {
      matchedSlug = uni.slug;
    }
  }
  return matchedSlug;
}

export function createBoothSessionToken(slug: string, ttlSeconds = 60 * 60 * 14): string {
  const secret = getSessionSecret() || getBoothSecret();
  const payload = Buffer.from(
    JSON.stringify({
      role: "booth_head",
      slug: slug.toLowerCase(),
      exp: Math.floor(Date.now() / 1000) + ttlSeconds,
    })
  ).toString("base64url");
  const sig = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyBoothSessionToken(token: string | undefined | null): string | null {
  if (!token) return null;
  const secret = getSessionSecret() || getBoothSecret();

  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expectedSig = createHmac("sha256", secret).update(payload).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      role?: string;
      slug?: string;
      exp?: number;
    };
    if (
      parsed.role !== "booth_head" ||
      typeof parsed.slug !== "string" ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }
    if (parsed.exp <= Math.floor(Date.now() / 1000)) return null;
    return parsed.slug.toLowerCase();
  } catch {
    return null;
  }
}

export function generatePassCode(): string {
  const bytes = randomBytes(6);
  let code = "BUF11-";
  for (let i = 0; i < 6; i += 1) {
    code += PASS_ALPHABET[bytes[i] % PASS_ALPHABET.length];
  }
  return code;
}

export function buildAttendanceDedupeKey(fullName: string, origin: string): string {
  const canonical = `${fullName.trim().toLowerCase()}|${origin.trim().toLowerCase()}`;
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

function signDeviceId(deviceId: string): string {
  return createHmac("sha256", getBoothSecret())
    .update(`device:${deviceId}`)
    .digest("base64url")
    .slice(0, 24);
}

function verifyDeviceCookie(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const parts = raw.split(".");
  if (parts.length !== 2) return null;
  const [deviceId, sig] = parts;
  if (!/^[a-f0-9]{32}$/.test(deviceId) || !sig) return null;
  const expected = signDeviceId(deviceId);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return deviceId;
}

export function resolveOrCreateDeviceId(req: NextRequest): {
  deviceId: string;
  deviceHash: string;
  cookieValue: string;
  isNew: boolean;
} {
  const existingCookie = req.cookies.get(DEVICE_COOKIE_NAME)?.value;
  const verifiedId = verifyDeviceCookie(existingCookie);
  if (verifiedId && existingCookie) {
    return {
      deviceId: verifiedId,
      deviceHash: createHash("sha256").update(verifiedId, "utf8").digest("hex"),
      cookieValue: existingCookie,
      isNew: false,
    };
  }
  const deviceId = randomBytes(16).toString("hex");
  const cookieValue = `${deviceId}.${signDeviceId(deviceId)}`;
  return {
    deviceId,
    deviceHash: createHash("sha256").update(deviceId, "utf8").digest("hex"),
    cookieValue,
    isNew: true,
  };
}

export function attachDeviceCookie(res: NextResponse, cookieValue: string): void {
  res.cookies.set(DEVICE_COOKIE_NAME, cookieValue, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function buildGuestbookDedupeKey(message: string): string {
  const canonical = message.toLowerCase().trim();
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

export function getClientIp(req: NextRequest): string {
  const vercelIp = req.headers.get("x-vercel-forwarded-for");
  if (vercelIp) return vercelIp.split(",")[0].trim();
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return "unknown";
}

export function isBotTrapTriggered(
  honeypot: string | undefined,
  formOpenedAt: number | undefined
): boolean {
  if (honeypot && honeypot.trim().length > 0) return true;
  if (typeof formOpenedAt === "number") {
    const elapsed = Date.now() - formOpenedAt;
    if (elapsed < 350 || elapsed > 1000 * 60 * 60 * 24 * 7) {
      return true;
    }
  }
  return false;
}

/**
 * Rate limiter terdistribusi berbasis Postgres agar tetap akurat di Vercel Serverless.
 * Mendukung sharding baris untuk endpoint publik ramai (mis. Wi-Fi sekolah bersama)
 * agar ratusan request serentak tidak mengantre pada satu lock baris yang sama.
 */
export async function checkRateLimit(opts: {
  scope: string;
  identifier: string;
  limit: number;
  windowSeconds: number;
  shards?: number;
}): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  if (!isDatabaseConfigured()) {
    return { allowed: true, retryAfterSeconds: 0 };
  }

  const shardCount = Math.max(1, opts.shards ?? 1);
  const shardIdx = shardCount > 1 ? Math.floor(Math.random() * shardCount) : 0;
  const effectiveLimit =
    shardCount > 1 ? Math.max(1, Math.ceil(opts.limit / shardCount)) : opts.limit;

  const hashedId = createHash("sha256")
    .update(`${opts.scope}:${opts.identifier}`)
    .digest("hex")
    .slice(0, 44);
  const bucketKey = `${opts.scope}:${shardIdx}:${hashedId}`.slice(0, 128);

  const rows = await withDb(
    async (sql) =>
      (await sql`
        INSERT INTO buf_rate_limits (bucket_key, hit_count, reset_at)
        VALUES (${bucketKey}, 1, NOW() + (${opts.windowSeconds} * INTERVAL '1 second'))
        ON CONFLICT (bucket_key) DO UPDATE SET
          hit_count = CASE
            WHEN buf_rate_limits.reset_at <= NOW() THEN 1
            ELSE buf_rate_limits.hit_count + 1
          END,
          reset_at = CASE
            WHEN buf_rate_limits.reset_at <= NOW()
              THEN NOW() + (${opts.windowSeconds} * INTERVAL '1 second')
            ELSE buf_rate_limits.reset_at
          END
        RETURNING hit_count, EXTRACT(EPOCH FROM (reset_at - NOW()))::INTEGER AS ttl
      `) as Array<{ hit_count: number; ttl: number }>
  );

  if (Math.random() < 0.01) {
    withDb((sql) => sql`DELETE FROM buf_rate_limits WHERE reset_at < NOW() - INTERVAL '1 hour'`).catch(
      () => {}
    );
  }

  const row = rows[0];
  if (!row) return { allowed: true, retryAfterSeconds: 0 };

  return {
    allowed: row.hit_count <= effectiveLimit,
    retryAfterSeconds: Math.max(1, row.ttl || opts.windowSeconds),
  };
}

/**
 * Mencegah CSV / Spreadsheet Formula Injection saat file dibuka di Excel / Google Sheets.
 */
export function sanitizeSpreadsheetText(raw: unknown): string {
  const str = String(raw ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, " ");
  return /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
}

export function escapeCsvCell(raw: unknown): string {
  const safe = sanitizeSpreadsheetText(raw);
  return `"${safe.replace(/"/g, '""')}"`;
}
