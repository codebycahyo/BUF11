import Link from "next/link";

export default function NotFound() {
  return (
    <section className="grid min-h-[70vh] place-items-center px-6 py-16 bg-cream">
      <div className="text-center max-w-md bg-white rounded-lg border border-line p-8 shadow-soft">
        <p className="font-display text-5xl font-semibold text-ink-muted">404</p>
        <h1 className="mt-2 font-display text-2xl font-semibold text-ink">Halaman tidak ada</h1>
        <p className="mt-3 text-sm text-ink-muted">Cek lagi tautannya, atau kembali ke beranda.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/" className="btn-primary min-h-[44px] justify-center">
            Beranda
          </Link>
          <Link href="/directory" className="btn-secondary min-h-[44px] justify-center">
            Directory
          </Link>
        </div>
      </div>
    </section>
  );
}
