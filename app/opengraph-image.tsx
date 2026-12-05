import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const runtime = "edge";
export const alt = `${site.fullName} — ${site.theme}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#2535F5",
          padding: "72px",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: 18,
                background: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 8,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${site.url}/logo-buf11.png`}
                width={56}
                height={56}
                alt=""
                style={{ objectFit: "contain" }}
              />
            </div>
            <div style={{ fontSize: 30, fontWeight: 800 }}>BUF #11</div>
          </div>
          <div
            style={{
              padding: "10px 22px",
              borderRadius: 999,
              background: "#F7D117",
              color: "#101A8C",
              fontSize: 20,
              fontWeight: 800,
            }}
          >
            @buf.11_
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: "#FFF8CC" }}>
            Bamsayota University Fair ke-11 · SMA Negeri 1 Bambanglipuro
          </div>
          <div style={{ fontSize: 72, fontWeight: 900, lineHeight: 1.05, maxWidth: 980 }}>
            You&apos;re On Your Own Now!
          </div>
          <div style={{ fontSize: 32, fontWeight: 700, color: "#F7D117" }}>
            Melangkah Mandiri, Tumbuh Berdikari
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 24,
            color: "#FFF8CC",
          }}
        >
          <div>30 Institusi Peserta · Talkshow · Hiburan</div>
          <div>19–20 Januari 2027</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
