import Link from "next/link";
import { campusGroups } from "@/data/universities";

export function CampusGroups() {
  return (
    <section id="kelompok-kampus" className="py-16 sm:py-20 bg-cream border-b border-line">
      <div className="container-x">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="eyebrow mb-3">Kelompok Perguruan Tinggi</span>
            <h2 className="font-display font-semibold text-3xl sm:text-4xl text-ink">
              4 Kelompok Institusi Peserta
            </h2>
          </div>
          <Link
            href="/directory"
            className="min-h-[44px] inline-flex items-center font-semibold text-sm text-ink-muted hover:underline"
          >
            Lihat seluruh 30 institusi →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {campusGroups.map((group) => (
            <Link
              key={group.category}
              href={`/directory?kategori=${encodeURIComponent(group.category)}`}
              className="group bg-white rounded-md p-6 border border-line shadow-soft hover:-translate-y-1 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="px-3 py-1 rounded-full bg-cream text-ink  text-xs font-semibold">
                    {group.category}
                  </span>
                  <span className="font-display font-semibold text-2xl text-ink-muted">
                    {group.count}
                  </span>
                </div>
                <h3 className="font-display font-semibold text-lg text-ink mb-2 group-hover:text-ink-muted">
                  {group.title}
                </h3>
                <p className="text-sm text-ink-muted leading-relaxed mb-3">
                  {group.desc}
                </p>
              </div>
              <div className="pt-3 border-t border-line text-xs font-semibold text-ink">
                Contoh: <span className="font-medium text-ink-muted">{group.examples}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
