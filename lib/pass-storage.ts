export const ACTIVE_PASS_STORAGE_KEY = "buf11_active_pass";
const ACTIVE_PASS_COOKIE_NAME = "buf11_active_pass";
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

export type ActivePass = {
  passCode: string;
  fullName: string;
  origin: string;
  role: string;
  visitDay: string;
  checkedIn?: boolean;
  checkedInDays?: string[];
  createdAt: string;
};

function parseActivePassRaw(raw: string | null | undefined): ActivePass | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ActivePass>;
    if (typeof parsed.passCode !== "string" || !/^BUF11-[A-Z0-9]{6}$/.test(parsed.passCode)) {
      return null;
    }
    const visitDay = typeof parsed.visitDay === "string" && parsed.visitDay ? parsed.visitDay : "belum";
    const checkedInDays = Array.isArray(parsed.checkedInDays)
      ? parsed.checkedInDays.filter((d): d is string => typeof d === "string")
      : undefined;
    const checkedIn =
      typeof parsed.checkedIn === "boolean"
        ? parsed.checkedIn
        : visitDay === "hari-1" || visitDay === "hari-2" || visitDay === "keduanya";

    return {
      passCode: parsed.passCode,
      fullName: typeof parsed.fullName === "string" && parsed.fullName ? parsed.fullName : "Peserta BUF #11",
      origin: typeof parsed.origin === "string" ? parsed.origin : "",
      role: typeof parsed.role === "string" ? parsed.role : "",
      visitDay,
      checkedIn,
      checkedInDays,
      createdAt: typeof parsed.createdAt === "string" ? parsed.createdAt : "",
    };
  } catch {
    return null;
  }
}

function readPassCookie(): string | null {
  if (typeof document === "undefined") return null;
  try {
    const prefix = `${ACTIVE_PASS_COOKIE_NAME}=`;
    const parts = document.cookie.split(";");
    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed.startsWith(prefix)) {
        return decodeURIComponent(trimmed.slice(prefix.length));
      }
    }
    return null;
  } catch {
    return null;
  }
}

function writePassCookie(serialized: string): void {
  if (typeof document === "undefined") return;
  try {
    const secure =
      typeof window !== "undefined" && window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${ACTIVE_PASS_COOKIE_NAME}=${encodeURIComponent(
      serialized
    )}; Path=/; Max-Age=${COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
  } catch {
    /* ignore cookie errors */
  }
}

function deletePassCookie(): void {
  if (typeof document === "undefined") return;
  try {
    document.cookie = `${ACTIVE_PASS_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
  } catch {
    /* ignore cookie errors */
  }
}

export function readActivePass(): ActivePass | null {
  if (typeof window === "undefined") return null;
  try {
    const fromStorage = parseActivePassRaw(window.localStorage.getItem(ACTIVE_PASS_STORAGE_KEY));
    if (fromStorage) {
      // Pastikan cookie cadangan juga tetap tersinkron
      if (!readPassCookie()) {
        writePassCookie(JSON.stringify(fromStorage));
      }
      return fromStorage;
    }
  } catch {
    /* fallback to cookie */
  }

  const fromCookie = parseActivePassRaw(readPassCookie());
  if (fromCookie) {
    try {
      window.localStorage.setItem(ACTIVE_PASS_STORAGE_KEY, JSON.stringify(fromCookie));
    } catch {
      /* ignore storage errors */
    }
    return fromCookie;
  }

  return null;
}

export function saveActivePass(pass: ActivePass): void {
  if (typeof window === "undefined") return;
  const serialized = JSON.stringify(pass);
  try {
    window.localStorage.setItem(ACTIVE_PASS_STORAGE_KEY, serialized);
  } catch {
    /* ignore storage quota errors */
  }
  writePassCookie(serialized);
}

export function clearActivePass(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(ACTIVE_PASS_STORAGE_KEY);
  } catch {
    /* ignore storage errors */
  }
  deletePassCookie();
}
