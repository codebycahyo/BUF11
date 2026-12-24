import { Check } from "lucide-react";
import { tiers } from "@/data/sponsors";
import { site } from "@/lib/site";

export function StrategicTiers() {
  return (
    <div className="space-y-12">
      {/* Tabel Ringkas 5 Paket (Nominal sebagai teks) */}
      <div className="bg-white rounded-lg border border-line overflow-hidden shadow-soft">
        <div className="p-6 border-b border-line">
          <h2 className="font-display font-semibold text-2xl text-ink">
            Ringkasan 5 Paket Sponsorship
          </h2>
          <p className="text-sm text-ink-muted mt-1">
            Paket Diamond dan Platinum mencakup penayangan logo di website BUF #11 selama 1 tahun penuh.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-ink text-white">
                <th className="p-4 font-display font-semibold">Paket</th>
                <th className="p-4 font-display font-semibold">Nilai</th>
                <th className="p-4 font-display font-semibold">Ukuran Logo</th>
                <th className="p-4 font-display font-semibold">Logo di Website</th>
                <th className="p-4 font-display font-semibold">Promosi Medsos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-royal/15">
              {tiers.map((t) => (
                <tr key={t.id} className="hover:bg-cream/50 transition-colors">
                  <td className="p-4 font-display font-semibold text-ink">{t.tier}</td>
                  <td className="p-4 font-semibold text-ink-muted">{t.minValue}</td>
                  <td className="p-4 font-semibold text-ink-muted">{t.logoSize}</td>
                  <td className="p-4 font-semibold text-ink-muted">{t.websiteDuration}</td>
                  <td className="p-4 text-ink-muted">{t.socialPromo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Kartu Benefit Tiap Paket */}
      <div>
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="eyebrow mb-3">Rincian Benefit</span>
          <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
            Benefit per Paket Sponsor
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {tiers.map((t) => {
            const isMain = t.id === "diamond" || t.id === "platinum";
            return (
              <div
                key={t.id}
                className={`h-full rounded-lg p-7 flex flex-col justify-between  ${
                  isMain
                    ? "bg-ink text-white shadow-soft"
                    : "bg-white text-ink shadow-soft"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        isMain
                          ? "bg-cream text-ink"
                          : "bg-cream text-ink "
                      }`}
                    >
                      {t.tier}
                    </span>
                    <span className={`text-xs font-semibold ${isMain ? "text-white/90" : "text-ink-muted"}`}>
                      {t.badgeText}
                    </span>
                  </div>
                  <div className="font-display text-3xl font-semibold mb-5">{t.minValue}</div>
                  <ul className="space-y-2.5 mb-8">
                    {t.perks.map((p) => (
                      <li key={p} className="flex items-start gap-2.5 text-sm leading-relaxed">
                        <Check
                          className={`h-4 w-4 shrink-0 mt-1 ${
                            isMain ? "text-sun" : "text-ink-muted"
                          }`}
                        />
                        <span className={isMain ? "text-white/95" : "text-ink-muted"}>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href={`${site.contacts.sponsorship.waUrl}%20(Paket%20${t.tier})`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`min-h-[44px] w-full inline-flex items-center justify-center rounded-md font-semibold text-xs py-3 transition-colors ${
                    isMain
                      ? "bg-white hover:bg-cream  text-ink "
                      : "bg-ink hover:bg-ink-soft text-white"
                  }`}
                >
                  Ajukan Paket {t.tier} via WhatsApp →
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
