"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { cn } from "@/lib/utils";

type LocalQrCodeProps = {
  value: string;
  alt: string;
  size?: number;
  darkColor?: string;
  className?: string;
};

export function LocalQrCode({
  value,
  alt,
  size = 180,
  darkColor = "#101A8C",
  className,
}: LocalQrCodeProps) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 1,
      errorCorrectionLevel: "M",
      color: {
        dark: darkColor,
        light: "#FFFFFF",
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [value, size, darkColor]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className={cn(
          "rounded-lg border border-line/30 bg-cream/60 grid place-items-center text-[11px] font-medium text-ink-muted",
          className
        )}
      >
        Memuat QR…
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={alt}
      width={size}
      height={size}
      className={cn("rounded-lg object-contain bg-white", className)}
    />
  );
}
