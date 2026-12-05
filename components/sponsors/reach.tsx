import { cooperationForms } from "@/data/sponsors";

export function AudienceReach() {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {cooperationForms.map((form) => (
        <div key={form.title} className="buf-card">
          <span className="inline-block px-3 py-1 rounded-full bg-cream text-ink border border-line text-xs font-semibold mb-3">
            Bentuk Kerja Sama
          </span>
          <h3 className="font-display text-2xl font-semibold text-ink mb-2">
            {form.title}
          </h3>
          <p className="text-sm text-ink-muted leading-relaxed">{form.description}</p>
        </div>
      ))}
    </div>
  );
}
