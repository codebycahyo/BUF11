"use client";

import { useState } from "react";
import { CheckCircle2, ArrowRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const roles = ["University Student", "Prospective Undergraduate", "Company / Recruiter", "Educator", "VIP Guest"];
const interests = ["STEM & Tech", "Liberal Arts", "Business & Law", "Art & Design", "Scholarships", "Networking"];

export function RegisterForm() {
  const [role, setRole] = useState(roles[0]);
  const [picked, setPicked] = useState<string[]>(["STEM & Tech"]);
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");

  function toggle(i: string) {
    setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setTimeout(() => setStatus("done"), 1100);
  }

  if (status === "done") {
    return (
      <div className="rounded-[1.5rem] border border-line bg-white p-8 text-center shadow-card sm:p-12">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-iris-50 text-iris-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h3 className="mt-6 font-display text-2xl font-semibold text-ink">
          You&apos;re on the list!
        </h3>
        <p className="mx-auto mt-2 max-w-sm text-sm text-ink-muted">
          Thank you for registering for BUF 2026. A confirmation with your digital
          pass and personalized schedule is on its way to your inbox.
        </p>
        <Button
          className="mt-7"
          onClick={() => {
            setStatus("idle");
            setPicked(["STEM & Tech"]);
          }}
        >
          Register another attendee
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-[1.5rem] border border-line bg-white p-6 shadow-card sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="First name" name="firstName" placeholder="Ada" required />
        <Field label="Last name" name="lastName" placeholder="Lovelace" required />
        <Field
          label="Email address"
          name="email"
          type="email"
          placeholder="you@university.edu"
          required
          className="sm:col-span-2"
        />
        <Field
          label="Country / Region"
          name="country"
          placeholder="Singapore"
          className="sm:col-span-2"
        />
      </div>

      <fieldset className="mt-6">
        <legend className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
          I am attending as
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {roles.map((r) => (
            <button
              type="button"
              key={r}
              onClick={() => setRole(r)}
              className={cn(
                "rounded-full border px-3.5 py-2 text-sm font-medium transition-all focus-ring",
                role === r
                  ? "border-transparent bg-iris-600 text-white"
                  : "border-line bg-white text-ink-muted hover:border-iris-200 hover:text-ink",
              )}
            >
              {r}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
          Areas of interest
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {interests.map((i) => {
            const on = picked.includes(i);
            return (
              <button
                type="button"
                key={i}
                onClick={() => toggle(i)}
                aria-pressed={on}
                className={cn(
                  "rounded-full border px-3.5 py-2 text-sm font-medium transition-all focus-ring",
                  on
                    ? "border-iris-200 bg-iris-50 text-iris-700"
                    : "border-line bg-white text-ink-muted hover:border-iris-200 hover:text-ink",
                )}
              >
                {i}
              </button>
            );
          })}
        </div>
      </fieldset>

      <Button
        type="submit"
        size="lg"
        className="mt-8 w-full"
        disabled={status === "loading"}
      >
        {status === "loading" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Securing your spot…
          </>
        ) : (
          <>
            Complete Registration
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </Button>
      <p className="mt-4 text-center text-xs text-ink-faint">
        Free general admission. By registering you agree to our Terms of Service.
      </p>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  placeholder,
  required,
  className,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <label
        htmlFor={name}
        className="text-xs font-semibold uppercase tracking-wide text-ink-muted"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className="mt-1.5 h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm text-ink placeholder:text-ink-faint focus-ring"
      />
    </div>
  );
}
