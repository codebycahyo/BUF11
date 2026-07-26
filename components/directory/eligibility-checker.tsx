"use client";

import { useState } from "react";
import { CheckCircle2, ShieldCheck } from "lucide-react";

export function EligibilityChecker() {
  const [field, setField] = useState("Applied Engineering");
  const [gpa, setGpa] = useState("");
  const [result, setResult] = useState<string | null>(null);

  function check(e: React.FormEvent) {
    e.preventDefault();
    const value = parseFloat(gpa);
    if (!value || Number.isNaN(value)) {
      setResult("Enter a valid academic score to check your eligibility.");
      return;
    }
    setResult(
      value >= 3.5
        ? "You likely qualify for the Visionary Fellowship — full funding."
        : "You may qualify for a partial Global Impact Grant. Speak with an advisor.",
    );
  }

  return (
    <form
      onSubmit={check}
      className="rounded-2xl border border-line bg-white p-6 shadow-card"
    >
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-iris-600" />
        <h3 className="font-display text-xl font-semibold text-ink">
          Eligibility Checker
        </h3>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <label className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Primary Field of Interest
          </label>
          <select
            value={field}
            onChange={(e) => setField(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3 text-sm text-ink focus-ring"
          >
            <option>Applied Engineering</option>
            <option>Human-Centric AI Systems</option>
            <option>Quantum Finance</option>
            <option>Sustainable Urban Design</option>
            <option>Liberal Arts &amp; Humanities</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Academic Performance (GPA / Equivalent)
          </label>
          <input
            value={gpa}
            onChange={(e) => setGpa(e.target.value)}
            inputMode="decimal"
            placeholder="e.g. 3.9 / 4.0"
            className="mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3 text-sm text-ink placeholder:text-ink-faint focus-ring"
          />
        </div>
      </div>

      <button
        type="submit"
        className="mt-5 h-11 w-full rounded-xl bg-ink text-sm font-semibold text-white transition-colors hover:bg-ink-soft focus-ring"
      >
        Check My Eligibility
      </button>

      {result && (
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-iris-50 p-3 text-sm text-iris-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-iris-600" />
          {result}
        </p>
      )}
    </form>
  );
}
