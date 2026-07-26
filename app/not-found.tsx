import { Button } from "@/components/ui/button";
import { OwlMascot } from "@/components/common/owl-mascot";

export default function NotFound() {
  return (
    <section className="grid min-h-[70vh] place-items-center px-6 pt-24">
      <div className="text-center">
        <div className="mx-auto grid h-24 w-24 place-items-center rounded-3xl bg-[radial-gradient(circle_at_50%_35%,#181826,#0A0A12)]">
          <OwlMascot className="h-16 w-16" />
        </div>
        <p className="mt-8 font-display text-6xl font-semibold text-gradient">404</p>
        <h1 className="mt-2 font-display text-2xl font-semibold text-ink">
          This page took a gap year.
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm text-ink-muted">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
          Let&apos;s get you back on track.
        </p>
        <Button href="/" className="mt-8">
          Back to home
        </Button>
      </div>
    </section>
  );
}
