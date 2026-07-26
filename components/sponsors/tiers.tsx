"use client";

import { useState } from "react";
import { Check, Crown } from "lucide-react";
import { tiers } from "@/data/sponsors";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function StrategicTiers() {
  const [mode, setMode] = useState<"annual" | "event">("annual");

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Strategic Tiers
          </h2>
          <p className="mt-3 max-w-md text-[15px] text-ink-muted">
            Choose a partnership level that aligns with your brand objectives.
          </p>
        </div>
        <div className="inline-flex rounded-full border border-line bg-white p-1 shadow-soft">
          {(["annual", "event"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium capitalize transition-all focus-ring",
                mode === m ? "bg-iris-600 text-white" : "text-ink-muted hover:text-ink",
              )}
            >
              {m === "annual" ? "Annual" : "Event-Specific"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 grid gap-5 lg:grid-cols-4">
        {tiers.map((tier) => (
          <div
            key={tier.id}
            className={cn(
              "relative flex flex-col rounded-[1.5rem] border p-6 shadow-soft transition-all duration-500 hover:-translate-y-1.5 hover:shadow-card",
              tier.dark
                ? "border-white/10 bg-ink text-white"
                : tier.featured
                  ? "border-iris-200 bg-white ring-2 ring-iris-500/40"
                  : "border-line bg-white",
            )}
          >
            {tier.featured && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-gradient px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-glow">
                Most Popular
              </span>
            )}
            <div className="flex items-center justify-between">
              <span
                className={cn(
                  "text-[11px] font-semibold uppercase tracking-wide",
                  tier.dark ? "text-white/50" : "text-ink-faint",
                )}
              >
                {tier.tier}
              </span>
              {tier.dark && <Crown className="h-4 w-4 text-violet-400" />}
            </div>
            <h3
              className={cn(
                "mt-2 font-display text-2xl font-semibold",
                tier.dark ? "text-white" : "text-ink",
              )}
            >
              {tier.name}
            </h3>

            <ul className="mt-5 flex-1 space-y-3">
              {tier.perks.map((perk) => (
                <li key={perk} className="flex items-start gap-2.5">
                  <span
                    className={cn(
                      "mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full",
                      tier.dark ? "bg-violet-500/30 text-violet-300" : "bg-iris-100 text-iris-600",
                    )}
                  >
                    <Check className="h-3 w-3" />
                  </span>
                  <span
                    className={cn(
                      "text-sm",
                      tier.dark ? "text-white/75" : "text-ink-muted",
                    )}
                  >
                    {perk}
                  </span>
                </li>
              ))}
            </ul>

            <Button
              href="/register"
              variant={tier.dark ? "white" : tier.featured ? "primary" : "outline"}
              className="mt-6 w-full"
            >
              {tier.cta}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
