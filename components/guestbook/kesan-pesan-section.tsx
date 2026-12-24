"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, EyeOff, MessageSquareHeart, Send, ShieldCheck, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { ATTENDANCE_ROLES } from "@/lib/validation";

type PublicGuestbookItem = {
  id: string;
  role: string;
  rating: number;
  message: string;
  createdAt: string;
};

function formatDateId(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function KesanPesanSection() {
  const [fullName, setFullName] = useState("");
  const [origin, setOrigin] = useState("");
  const [role, setRole] = useState<(typeof ATTENDANCE_ROLES)[number]>(ATTENDANCE_ROLES[0]);
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [formOpenedAt, setFormOpenedAt] = useState<number>(() => Date.now());

  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const [items, setItems] = useState<PublicGuestbookItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(true);

  useEffect(() => {
    setFormOpenedAt(Date.now());
    fetch("/api/kesan-pesan")
      .then((r) => r.json())
      .then((data: { items?: PublicGuestbookItem[] }) => {
        if (Array.isArray(data.items)) {
          setItems(data.items);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingItems(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isBusy || submitted) return;

    const cleanName = fullName.trim();
    const cleanOrigin = origin.trim();
    const cleanMsg = message.trim();

    if (cleanName.length < 2) {
      setError("Tulis nama lengkap (minimal 2 karakter).");
      return;
    }
    if (cleanOrigin.length < 2) {
      setError("Tulis kelas, asal sekolah, atau instansi (minimal 2 karakter).");
      return;
    }
    if (cleanMsg.length < 5) {
      setError("Tulis kesan & pesan minimal 5 karakter.");
      return;
    }

    setError(null);
    setIsBusy(true);

    try {
      const res = await fetch("/api/kesan-pesan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: cleanName,
          origin: cleanOrigin,
          role,
          rating,
          message: cleanMsg,
          companyWebsite,
          formOpenedAt,
        }),
      });

      const payload = (await res.json()) as { saved?: boolean; error?: string };
      if (!res.ok) {
        setError(payload.error || "Gagal menyimpan kesan & pesan.");
        setIsBusy(false);
        return;
      }

      setSubmitted(true);
    } catch {
      setError("Koneksi gagal. Periksa internet lalu coba lagi.");
    } finally {
      setIsBusy(false);
    }
  }

  function resetForm() {
    setSubmitted(false);
    setFullName("");
    setOrigin("");
    setMessage("");
    setRating(5);
    setError(null);
    setFormOpenedAt(Date.now());
  }

  return (
    <div className="space-y-14">
      {/* Grid Form & Info Privasi */}
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <aside className="lg:col-span-5 space-y-4">
          <div className="rounded-lg border border-line bg-white p-6 shadow-soft">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-line/20 bg-cream text-ink mb-4">
              <EyeOff className="h-5 w-5" aria-hidden />
            </div>
            <h2 className="font-display text-lg font-semibold text-ink">
              Privasi Nama Terjaga
            </h2>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">
              Kesan dan pesan yang kamu kirim langsung tersimpan khusus untuk catatan evaluasi panitia BUF #11.
            </p>
            <p className="mt-3 text-sm text-ink-muted leading-relaxed">
              Jika panitia memilih pesanmu sebagai kutipan pilihan untuk ditampilkan di halaman ini,{" "}
              <span className="font-semibold text-ink">
                nama dan asal sekolahmu otomatis disembunyikan (disamarkan sebagai anonim).
              </span>
            </p>
          </div>
        </aside>

        <div className="lg:col-span-7">
          {submitted ? (
            <div className="rounded-lg border border-line bg-white p-8 text-center shadow-soft sm:p-10">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-cream text-ink border border-line/20">
                <CheckCircle2 className="h-7 w-7" aria-hidden />
              </div>
              <h3 className="mt-4 font-display text-2xl font-semibold text-ink">
                Kesan &amp; Pesan Tersimpan
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted leading-relaxed">
                Terima kasih sudah berbagi cerita tentang BUF #11. Masukanmu sudah masuk ke catatan panitia—jika terpilih tayang, namamu tetap dirahasiakan secara anonim.
              </p>
              <button
                type="button"
                onClick={resetForm}
                className="mt-6 min-h-[44px] px-5 py-2.5 rounded-md border border-line bg-cream text-sm font-semibold text-ink hover:bg-white"
              >
                Tulis kesan &amp; pesan lainnya
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-lg border border-line bg-white p-7 shadow-soft sm:p-9 space-y-5"
              noValidate
            >
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">
                  Tulis Kesan &amp; Pesanmu
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  Ceritakan pengalamanmu mengikuti pameran kampus, talkshow, atau stand di BUF #11.
                </p>
              </div>

              <div className="sr-only" aria-hidden="true">
                <label htmlFor="kp-company-website">Jangan diisi</label>
                <input
                  id="kp-company-website"
                  name="companyWebsite"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={companyWebsite}
                  onChange={(e) => setCompanyWebsite(e.target.value)}
                />
              </div>

              {error ? (
                <div
                  role="alert"
                  className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
                >
                  {error}
                </div>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="kp-name" className="block text-sm font-semibold text-ink mb-1.5">
                    Nama lengkap <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="kp-name"
                    type="text"
                    maxLength={100}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Hanya terlihat oleh panitia"
                    className="h-11 w-full rounded-md border border-line/25 bg-cream/40 px-4 text-sm text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none focus-ring"
                  />
                </div>
                <div>
                  <label htmlFor="kp-origin" className="block text-sm font-semibold text-ink mb-1.5">
                    Kelas / sekolah / instansi <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="kp-origin"
                    type="text"
                    maxLength={140}
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    placeholder="Contoh: XII-B / SMAN 1 Bantul"
                    className="h-11 w-full rounded-md border border-line/25 bg-cream/40 px-4 text-sm text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none focus-ring"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="kp-role" className="block text-sm font-semibold text-ink mb-1.5">
                    Kategori
                  </label>
                  <select
                    id="kp-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as (typeof ATTENDANCE_ROLES)[number])}
                    className="h-11 w-full rounded-md border border-line/25 bg-white px-3.5 text-sm font-medium text-ink focus:border-ink focus:outline-none focus-ring"
                  >
                    {ATTENDANCE_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-sm font-semibold text-ink mb-1.5">
                    Penilaian acara
                  </span>
                  <div className="flex items-center gap-1.5 h-11" role="group" aria-label="Rating bintang 1 sampai 5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`${star} bintang`}
                        aria-pressed={rating >= star}
                        className="p-1.5 rounded-md hover:bg-cream transition-colors focus-ring"
                      >
                        <Star
                          className={cn(
                            "h-6 w-6 transition-colors",
                            rating >= star
                              ? "fill-amber-400 text-amber-500"
                              : "text-line"
                          )}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="kp-message" className="block text-sm font-semibold text-ink">
                    Kesan &amp; pesan <span className="text-red-600">*</span>
                  </label>
                  <span className="text-xs text-ink-muted">{message.length}/400</span>
                </div>
                <textarea
                  id="kp-message"
                  rows={4}
                  maxLength={400}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Apa yang paling berkesan dari BUF #11? Ada saran untuk tahun berikutnya?"
                  className="w-full rounded-md border border-line/25 bg-cream/40 p-3.5 text-sm text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none focus-ring"
                />
              </div>

              <button
                type="submit"
                disabled={isBusy}
                aria-busy={isBusy}
                className="btn-primary w-full disabled:opacity-60 disabled:pointer-events-none"
              >
                <Send className="h-4 w-4" aria-hidden />
                <span>{isBusy ? "Mengirim…" : "Kirim Kesan & Pesan ke Panitia"}</span>
              </button>

              <p className="flex items-center justify-center gap-1.5 text-xs text-ink-muted">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden />
                <span>Identitas pengirim hanya dibuka untuk evaluasi internal panitia.</span>
              </p>
            </form>
          )}
        </div>
      </div>

      {/* Dinding Kesan & Pesan Pilihan (Anonim) */}
      <div className="border-t border-line pt-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            <span className="eyebrow mb-2">Kutipan Pilihan (Anonim)</span>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
              Suara Peserta &amp; Pengunjung BUF #11
            </h2>
          </div>
          <p className="text-xs text-ink-muted">
            Ditampilkan oleh panitia · Nama pengirim disembunyikan
          </p>
        </div>

        {loadingItems ? (
          <div className="rounded-lg border border-line bg-white p-8 text-center text-sm text-ink-muted">
            Memuat pesan pilihan…
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-lg border border-dashed border-line bg-white p-10 text-center">
            <MessageSquareHeart className="mx-auto h-7 w-7 text-ink-muted mb-3" aria-hidden />
            <p className="font-display font-semibold text-base text-ink">
              Belum ada pesan pilihan yang ditayangkan
            </p>
            <p className="mt-1 text-sm text-ink-muted max-w-md mx-auto">
              Pesan yang sudah dipilih panitia akan tampil di sini secara anonim tanpa menampilkan nama asli pengirim.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <article
                key={item.id}
                className="rounded-lg border border-line bg-white p-6 shadow-soft flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-0.5" aria-label={`Rating ${item.rating} dari 5`}>
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={cn(
                            "h-4 w-4",
                            idx < item.rating ? "fill-amber-400 text-amber-500" : "text-line/40"
                          )}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-medium text-ink-muted">
                      {formatDateId(item.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-ink leading-relaxed">“{item.message}”</p>
                </div>

                <div className="mt-5 pt-3 border-t border-line/20 flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-ink">Pengirim Anonim</span>
                  <span className="text-ink-muted truncate max-w-[60%] text-right">{item.role}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
