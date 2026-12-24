export const ACTIVE_PASS_STORAGE_KEY = "buf11_active_pass";

export type ActivePass = {
  passCode: string;
  fullName: string;
  origin: string;
  role: string;
  visitDay: string;
  createdAt: string;
};

export function readActivePass(): ActivePass | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ACTIVE_PASS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ActivePass>;
    if (typeof parsed.passCode !== "string" || !/^BUF11-[A-Z0-9]{6}$/.test(parsed.passCode)) {
      return null;
    }
    return {
      passCode: parsed.passCode,
      fullName: typeof parsed.fullName === "string" && parsed.fullName ? parsed.fullName : "Peserta BUF #11",
      origin: typeof parsed.origin === "string" ? parsed.origin : "",
      role: typeof parsed.role === "string" ? parsed.role : "",
      visitDay: typeof parsed.visitDay === "string" ? parsed.visitDay : "hari-1",
      createdAt: typeof parsed.createdAt === "string" ? parsed.createdAt : "",
    };
  } catch {
    return null;
  }
}

export function saveActivePass(pass: ActivePass): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ACTIVE_PASS_STORAGE_KEY, JSON.stringify(pass));
  } catch {
    /* ignore storage quota errors */
  }
}

export function clearActivePass(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(ACTIVE_PASS_STORAGE_KEY);
  } catch {
    /* ignore storage errors */
  }
}
