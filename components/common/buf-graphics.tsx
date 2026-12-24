"use client";

import { LocalQrCode } from "@/components/common/local-qr";

export function HandDrawnStar({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M32 5.5L39.2 21.8L57 23.8L43.5 35.6L47.4 53L32 43.8L16.6 53L20.5 35.6L7 23.8L24.8 21.8L32 5.5Z"
        fill="#F7D117"
        stroke="#101A8C"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BufPenMark({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="48" height="48" rx="14" fill="#2535F5" />
      <path
        d="M24 9L34 25L28 36H20L14 25L24 9Z"
        fill="#F7D117"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="23" r="2.8" fill="#101A8C" />
      <path d="M24 9V20.2" stroke="#101A8C" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="18" y="36" width="12" height="3.5" rx="1.75" fill="#FFFFFF" />
    </svg>
  );
}

export function WavyFooterTop() {
  return (
    <div className="w-full overflow-hidden leading-none bg-transparent" aria-hidden="true">
      <svg
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        className="w-full h-12 sm:h-16 md:h-20 block"
      >
        <path
          d="M0,45 C180,90 360,0 540,45 C720,90 900,0 1080,45 C1260,90 1350,25 1440,40 L1440,90 L0,90 Z"
          fill="#F7D117"
        />
        <path
          d="M0,58 C200,95 400,20 620,58 C840,95 1060,20 1280,58 C1360,72 1405,60 1440,52 L1440,90 L0,90 Z"
          fill="#2535F5"
        />
      </svg>
    </div>
  );
}

export function BufQrCard() {
  return (
    <div className="inline-flex flex-col items-center p-4 bg-white rounded-md border border-line shadow-sm">
      <LocalQrCode
        value="https://buf.bamsayota.id/"
        alt="Kode QR menuju website resmi BUF #11 di buf.bamsayota.id"
        size={144}
      />
      <span className="mt-2.5 text-xs font-semibold text-ink tracking-tight">
        buf.bamsayota.id
      </span>
      <span className="text-[11px] font-semibold text-ink-muted">
        Instagram: @buf.11_
      </span>
    </div>
  );
}
