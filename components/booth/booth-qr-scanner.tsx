"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import jsQR from "jsqr";
import {
  AlertCircle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Flashlight,
  Loader2,
  RefreshCw,
  ScanLine,
  Sparkles,
  Square,
  SwitchCamera,
  Ticket,
  X,
} from "lucide-react";
import { parseScannedQrUrl } from "@/lib/booth-qr-parse";
import {
  clearActivePass,
  readActivePass,
  saveActivePass,
  type ActivePass,
} from "@/lib/pass-storage";
import { cn } from "@/lib/utils";
import { BOOTH_TARGET, PASS_CODE_REGEX, visitDayLabel } from "@/lib/validation";

export type BoothScanResponse = {
  recorded: boolean;
  alreadyVisited: boolean;
  campusName: string;
  target: number;
  visitedCount: number;
  completed: boolean;
  visits: Array<{ slug: string; name: string; createdAt: string }>;
};

export type ProjectorCheckInResponse = {
  recorded: boolean;
  alreadyCheckedIn: boolean;
  sessionDay: string;
  classLabel: string;
  fullName: string;
  origin: string;
  role?: string;
  visitDay?: string;
  checkedInDays?: string[];
};

export function BoothQrScanner({
  passCode: propPassCode,
  onVisitRecorded,
  onProjectorCheckedIn,
  onClose,
  autoStart = true,
}: {
  passCode?: string | null;
  onVisitRecorded?: (result: BoothScanResponse) => void;
  onProjectorCheckedIn?: (result: ProjectorCheckInResponse) => void;
  onClose?: () => void;
  autoStart?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const scanGenerationRef = useRef(0);
  const isProcessingScanRef = useRef(false);
  const hasAutoStartedRef = useRef(false);
  const lastScanRef = useRef<{ text: string; time: number }>({ text: "", time: 0 });
  const mountedRef = useRef(true);
  const onVisitRecordedRef = useRef(onVisitRecorded);
  onVisitRecordedRef.current = onVisitRecorded;
  const onProjectorCheckedInRef = useRef(onProjectorCheckedIn);
  onProjectorCheckedInRef.current = onProjectorCheckedIn;

  const [activePass, setActivePass] = useState<ActivePass | null>(null);
  const activePassRef = useRef<ActivePass | null>(null);
  activePassRef.current = activePass;
  const [recoverMode, setRecoverMode] = useState<"code" | "name">("code");
  const [manualCode, setManualCode] = useState("");
  const [recoverName, setRecoverName] = useState("");
  const [recoverOrigin, setRecoverOrigin] = useState("");
  const [passReady, setPassReady] = useState(false);

  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [cameraState, setCameraState] = useState<"idle" | "starting" | "scanning" | "error">("idle");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [scanResult, setScanResult] = useState<BoothScanResponse | null>(null);
  const [projectorResult, setProjectorResult] = useState<ProjectorCheckInResponse | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);

  useEffect(() => {
    const saved = readActivePass();
    if (propPassCode && PASS_CODE_REGEX.test(propPassCode)) {
      if (saved?.passCode === propPassCode) {
        setActivePass(saved);
      } else {
        setActivePass({
          passCode: propPassCode,
          fullName: "Peserta BUF #11",
          origin: "",
          role: "",
          visitDay: "belum",
          checkedIn: false,
          createdAt: "",
        });
      }
    } else if (saved) {
      setActivePass(saved);
    }
    setPassReady(true);
  }, [propPassCode]);

  const stopCamera = useCallback((nextState: "idle" | "error" = "idle") => {
    scanGenerationRef.current += 1;
    isProcessingScanRef.current = false;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        try {
          track.stop();
        } catch {
          /* ignore */
        }
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      try {
        videoRef.current.pause();
      } catch {
        /* ignore */
      }
      videoRef.current.srcObject = null;
    }
    setTorchOn(false);
    setTorchSupported(false);
    if (mountedRef.current) {
      setCameraState(nextState);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopCamera("idle");
    };
  }, [stopCamera]);

  const handleDecodedQr = useCallback(
    async (rawText: string, passToUse: ActivePass) => {
      const parsed = parseScannedQrUrl(rawText);
      stopCamera("idle");

      if (!parsed.valid) {
        setScanError(parsed.reason);
        return;
      }

      setSubmitting(true);
      setScanError(null);

      try {
        if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
          navigator.vibrate(70);
        }
      } catch {
        /* vibrate optional */
      }

      try {
        if (parsed.kind === "projector") {
          const res = await fetch("/api/proyektor/checkin", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              passCode: passToUse.passCode,
              sessionDay: parsed.sessionDay,
              classLabel: parsed.classLabel,
              token: parsed.token,
            }),
          });
          const payload = (await res.json()) as Partial<ProjectorCheckInResponse> & {
            error?: string;
          };
          if (!res.ok) {
            if (res.status === 404) {
              clearActivePass();
              setActivePass(null);
            }
            if (res.status === 409 && payload.alreadyCheckedIn) {
              try {
                if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
                  navigator.vibrate([90, 70, 90]);
                }
              } catch {
                /* optional */
              }
              const dupObj: ProjectorCheckInResponse = {
                recorded: false,
                alreadyCheckedIn: true,
                sessionDay: payload.sessionDay || parsed.sessionDay,
                classLabel: payload.classLabel || parsed.classLabel,
                fullName: payload.fullName || passToUse.fullName,
                origin: payload.origin || passToUse.origin,
                role: payload.role || passToUse.role,
                visitDay: payload.visitDay || passToUse.visitDay,
                checkedInDays: Array.isArray(payload.checkedInDays)
                  ? payload.checkedInDays
                  : passToUse.checkedInDays,
              };
              const syncedPass: ActivePass = {
                ...passToUse,
                fullName: dupObj.fullName,
                origin: dupObj.origin,
                role: dupObj.role || passToUse.role,
                visitDay: dupObj.visitDay || passToUse.visitDay,
                checkedIn: true,
                checkedInDays: dupObj.checkedInDays,
              };
              saveActivePass(syncedPass);
              setActivePass(syncedPass);
              setProjectorResult(dupObj);
              onProjectorCheckedInRef.current?.(dupObj);
              return;
            }
            setScanError(payload.error || "Gagal mencatat presensi proyektor.");
            return;
          }
          const resultObj: ProjectorCheckInResponse = {
            recorded: Boolean(payload.recorded),
            alreadyCheckedIn: Boolean(payload.alreadyCheckedIn),
            sessionDay: payload.sessionDay || parsed.sessionDay,
            classLabel: payload.classLabel || parsed.classLabel,
            fullName: payload.fullName || passToUse.fullName,
            origin: payload.origin || passToUse.origin,
            role: payload.role || passToUse.role,
            visitDay: payload.visitDay || parsed.sessionDay,
            checkedInDays: Array.isArray(payload.checkedInDays)
              ? payload.checkedInDays
              : passToUse.checkedInDays,
          };
          const updatedPass: ActivePass = {
            ...passToUse,
            fullName: resultObj.fullName,
            origin: resultObj.origin,
            role: resultObj.role || passToUse.role,
            visitDay: resultObj.visitDay || passToUse.visitDay,
            checkedIn: true,
            checkedInDays: resultObj.checkedInDays,
          };
          saveActivePass(updatedPass);
          setActivePass(updatedPass);
          setProjectorResult(resultObj);
          onProjectorCheckedInRef.current?.(resultObj);
          return;
        }

        const res = await fetch("/api/booth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            passCode: passToUse.passCode,
            slug: parsed.slug,
            token: parsed.token,
          }),
        });
        const payload = (await res.json()) as Partial<BoothScanResponse> & { error?: string };

        if (!res.ok) {
          if (res.status === 404) {
            clearActivePass();
            setActivePass(null);
          }
          if (res.status === 409 && payload.alreadyVisited) {
            try {
              if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
                navigator.vibrate([90, 70, 90]);
              }
            } catch {
              /* optional */
            }
            const dupBooth: BoothScanResponse = {
              recorded: false,
              alreadyVisited: true,
              campusName: payload.campusName || parsed.campusName,
              target: typeof payload.target === "number" ? payload.target : BOOTH_TARGET,
              visitedCount: typeof payload.visitedCount === "number" ? payload.visitedCount : 1,
              completed: Boolean(payload.completed),
              visits: Array.isArray(payload.visits) ? payload.visits : [],
            };
            setScanResult(dupBooth);
            onVisitRecordedRef.current?.(dupBooth);
            return;
          }
          setScanError(payload.error || "Gagal mencatat kunjungan booth.");
          return;
        }

        const result: BoothScanResponse = {
          recorded: Boolean(payload.recorded),
          alreadyVisited: Boolean(payload.alreadyVisited),
          campusName: payload.campusName || parsed.campusName,
          target: typeof payload.target === "number" ? payload.target : BOOTH_TARGET,
          visitedCount: typeof payload.visitedCount === "number" ? payload.visitedCount : 1,
          completed: Boolean(payload.completed),
          visits: Array.isArray(payload.visits) ? payload.visits : [],
        };

        setScanResult(result);
        onVisitRecordedRef.current?.(result);
      } catch {
        setScanError("Koneksi internet terganggu saat menyimpan stempel booth.");
      } finally {
        setSubmitting(false);
      }
    },
    [stopCamera]
  );

  const startCamera = useCallback(
    async (overrideFacing?: "environment" | "user", overridePass?: ActivePass | null) => {
      const currentPass = overridePass ?? activePassRef.current;
      if (!currentPass) return;

      stopCamera("idle");
      const myGeneration = ++scanGenerationRef.current;
      isProcessingScanRef.current = false;
      const mode = overrideFacing ?? facingMode;

      setScanResult(null);
      setProjectorResult(null);
      setScanError(null);
      setCameraError(null);

      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        setCameraState("error");
        setCameraError(
          "Browser ini belum mendukung akses kamera langsung. Gunakan kamera bawaan HP atau Chrome/Safari versi terbaru."
        );
        return;
      }

      setCameraState("starting");

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        if (!mountedRef.current || scanGenerationRef.current !== myGeneration) {
          for (const t of stream.getTracks()) t.stop();
          return;
        }

        streamRef.current = stream;

        const track = stream.getVideoTracks()[0];
        if (track && typeof track.getCapabilities === "function") {
          const caps = track.getCapabilities() as MediaTrackCapabilities & { torch?: boolean };
          setTorchSupported(Boolean(caps?.torch));
        }

        const video = videoRef.current;
        if (!video) {
          for (const t of stream.getTracks()) t.stop();
          streamRef.current = null;
          return;
        }
        video.srcObject = stream;
        video.setAttribute("playsinline", "true");
        await video.play();

        if (!mountedRef.current || scanGenerationRef.current !== myGeneration) {
          for (const t of stream.getTracks()) t.stop();
          streamRef.current = null;
          return;
        }

        setCameraState("scanning");

        let lastDecodeAt = 0;
        const tick = (now: number) => {
          if (
            !mountedRef.current ||
            scanGenerationRef.current !== myGeneration ||
            isProcessingScanRef.current ||
            !streamRef.current ||
            !videoRef.current
          ) {
            return;
          }
          const vid = videoRef.current;

          if (vid.readyState >= vid.HAVE_ENOUGH_DATA && now - lastDecodeAt >= 110) {
            lastDecodeAt = now;
            const width = vid.videoWidth;
            const height = vid.videoHeight;
            if (width > 0 && height > 0) {
              const canvas = canvasRef.current || document.createElement("canvas");
              canvasRef.current = canvas;
              if (canvas.width !== width || canvas.height !== height) {
                canvas.width = width;
                canvas.height = height;
              }
              const ctx = canvas.getContext("2d", { willReadFrequently: true });
              if (ctx) {
                ctx.drawImage(vid, 0, 0, width, height);
                const imageData = ctx.getImageData(0, 0, width, height);
                const decoded = jsQR(imageData.data, width, height, {
                  inversionAttempts: "dontInvert",
                });
                if (decoded && decoded.data) {
                  const sameAsRecent =
                    decoded.data === lastScanRef.current.text &&
                    now - lastScanRef.current.time < 1800;
                  if (!sameAsRecent) {
                    lastScanRef.current = { text: decoded.data, time: now };
                    isProcessingScanRef.current = true;
                    void handleDecodedQr(decoded.data, activePassRef.current ?? currentPass);
                    return;
                  }
                }
              }
            }
          }

          rafRef.current = requestAnimationFrame(tick);
        };

        rafRef.current = requestAnimationFrame(tick);
      } catch (err) {
        if (!mountedRef.current || scanGenerationRef.current !== myGeneration) {
          return;
        }
        const errName = err instanceof Error ? err.name : "";
        setCameraState("error");
        if (errName === "NotAllowedError" || errName === "PermissionDeniedError") {
          setCameraError(
            "Izin kamera ditolak. Aktifkan izin kamera pada pengaturan browser untuk situs ini, lalu tekan Mulai Kamera Scanner."
          );
        } else if (errName === "NotFoundError" || errName === "DevicesNotFoundError") {
          setCameraError("Kamera tidak ditemukan pada perangkat ini.");
        } else {
          setCameraError(
            "Kamera tidak dapat dibuka (pastikan kamera tidak dipakai aplikasi lain)."
          );
        }
      }
    },
    [facingMode, handleDecodedQr, stopCamera]
  );

  // Auto-start hanya sekali saat pertama siap (tidak me-restart ulang saat state E-Pass ter-update pasca scan!)
  useEffect(() => {
    if (passReady && activePass && autoStart && !hasAutoStartedRef.current) {
      hasAutoStartedRef.current = true;
      void startCamera(undefined, activePass);
    }
  }, [passReady, activePass, autoStart, startCamera]);

  function handleSwitchCamera() {
    const nextMode = facingMode === "environment" ? "user" : "environment";
    setFacingMode(nextMode);
    if (cameraState === "scanning" || cameraState === "starting") {
      void startCamera(nextMode);
    }
  }

  async function toggleTorch() {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track || !torchSupported) return;
    const next = !torchOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      });
      setTorchOn(next);
    } catch {
      setTorchSupported(false);
    }
  }

  async function handleRecoverPass(e: React.FormEvent) {
    e.preventDefault();
    if (recoverMode === "code") {
      const normalized = manualCode.trim().toUpperCase();
      if (!PASS_CODE_REGEX.test(normalized)) {
        setScanError("Format Kode E-Pass harus seperti BUF11-7F3K2A.");
        return;
      }
    } else if (recoverName.trim().length < 2 || recoverOrigin.trim().length < 2) {
      setScanError("Masukkan Nama Lengkap dan Kelas/Asal sama seperti saat mendaftar.");
      return;
    }

    setScanError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/presensi/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          recoverMode === "code"
            ? { mode: "code", passCode: manualCode.trim().toUpperCase() }
            : {
                mode: "name",
                fullName: recoverName.trim(),
                origin: recoverOrigin.trim(),
              }
        ),
      });
      const data = (await res.json()) as Partial<ActivePass> & { error?: string };
      if (!res.ok || !data.passCode) {
        setScanError(
          data.error ||
            "E-Pass tidak ditemukan. Buat E-Pass terlebih dahulu di halaman /presensi."
        );
        return;
      }

      const nextPass: ActivePass = {
        passCode: data.passCode,
        fullName: data.fullName || "Peserta BUF #11",
        origin: data.origin || "",
        role: data.role || "",
        visitDay: data.visitDay || "belum",
        checkedIn: Boolean(data.checkedIn),
        checkedInDays: Array.isArray(data.checkedInDays) ? data.checkedInDays : [],
        createdAt: data.createdAt || "",
      };
      saveActivePass(nextPass);
      hasAutoStartedRef.current = false;
      setActivePass(nextPass);
    } catch {
      setScanError("Gagal memulihkan E-Pass. Periksa koneksi internet.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!passReady) {
    return (
      <div className="rounded-xl border border-line bg-white p-8 text-center text-sm text-ink-muted">
        Menyiapkan scanner…
      </div>
    );
  }

  // Belum ada E-Pass aktif di perangkat ini
  if (!activePass) {
    return (
      <div className="rounded-xl border border-line bg-white p-6 sm:p-8 shadow-soft space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-xs font-bold text-ink">
              <Ticket className="h-3.5 w-3.5" aria-hidden />
              E-Pass Diperlukan Sebelum Scan
            </span>
            <h2 className="mt-3 font-display text-xl font-bold text-ink">
              Aktifkan E-Pass Kamu Terlebih Dahulu
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Supaya kehadiran proyektor &amp; stempel booth tercatat ke namamu, buat E-Pass 1x atau pulihkan E-Pass yang sudah ada.
            </p>
          </div>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup scanner"
              className="min-h-[40px] min-w-[40px] grid place-items-center rounded-md border border-line/30 bg-cream text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        {scanError ? (
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-800">
            {scanError}
          </div>
        ) : null}

        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/presensi"
            onClick={onClose}
            className="min-h-[46px] px-5 py-2.5 rounded-md bg-ink hover:bg-ink-soft text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <span>Buat E-Pass Sekarang (30 Detik)</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <form onSubmit={handleRecoverPass} className="pt-4 border-t border-line/20 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink">
              Sudah pernah daftar / ke-logout? Pulihkan E-Pass:
            </span>
            <div className="inline-flex rounded-md border border-line/25 bg-cream/40 p-0.5">
              <button
                type="button"
                onClick={() => {
                  setRecoverMode("code");
                  setScanError(null);
                }}
                className={cn(
                  "px-2.5 py-1 rounded text-[11px] font-semibold transition-colors",
                  recoverMode === "code" ? "bg-ink text-white" : "text-ink-muted hover:text-ink"
                )}
              >
                Kode E-Pass
              </button>
              <button
                type="button"
                onClick={() => {
                  setRecoverMode("name");
                  setScanError(null);
                }}
                className={cn(
                  "px-2.5 py-1 rounded text-[11px] font-semibold transition-colors",
                  recoverMode === "name" ? "bg-ink text-white" : "text-ink-muted hover:text-ink"
                )}
              >
                Nama + Kelas
              </button>
            </div>
          </div>

          {recoverMode === "code" ? (
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="scanner-pass-code"
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value.toUpperCase())}
                placeholder="Contoh: BUF11-7F3K2A"
                className="h-11 flex-1 rounded-md border border-line/35 bg-cream/30 px-3.5 text-sm font-mono uppercase text-ink focus:border-ink focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting || !manualCode.trim()}
                className="min-h-[44px] px-4 py-2 rounded-md border border-line bg-cream hover:bg-white text-xs sm:text-sm font-semibold text-ink disabled:opacity-50"
              >
                {submitting ? "Memeriksa…" : "Aktifkan Scanner"}
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={recoverName}
                  onChange={(e) => setRecoverName(e.target.value)}
                  placeholder="Nama lengkap saat mendaftar"
                  className="h-11 w-full rounded-md border border-line/35 bg-cream/30 px-3.5 text-sm text-ink focus:border-ink focus:outline-none"
                />
                <input
                  type="text"
                  value={recoverOrigin}
                  onChange={(e) => setRecoverOrigin(e.target.value)}
                  placeholder="Kelas / asal sekolah"
                  className="h-11 w-full rounded-md border border-line/35 bg-cream/30 px-3.5 text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting || !recoverName.trim() || !recoverOrigin.trim()}
                className="w-full sm:w-auto min-h-[44px] px-4 py-2 rounded-md border border-line bg-cream hover:bg-white text-xs sm:text-sm font-semibold text-ink disabled:opacity-50"
              >
                {submitting ? "Mencari E-Pass…" : "Pulihkan & Aktifkan Scanner"}
              </button>
            </div>
          )}
        </form>
      </div>
    );
  }

  const target = scanResult?.target ?? BOOTH_TARGET;
  const count = scanResult?.visitedCount ?? 0;
  const pct = Math.min(100, Math.round((count / Math.max(1, target)) * 100));

  return (
    <div className="rounded-xl border border-line bg-white p-5 sm:p-6 shadow-soft space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
            <ScanLine className="h-4 w-4" aria-hidden />
            <span>Scanner QR Proyektor &amp; Booth BUF #11</span>
          </div>
          <p className="text-xs text-ink-muted mt-0.5">
            Aktif untuk{" "}
            <strong className="text-ink">{activePass.fullName}</strong>{" "}
            <span className="font-mono">({activePass.passCode})</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          {cameraState === "scanning" || cameraState === "starting" ? (
            <button
              type="button"
              onClick={() => stopCamera("idle")}
              className="min-h-[38px] px-3 py-1.5 rounded-md border border-red-200 bg-red-50 text-xs font-semibold text-red-700 inline-flex items-center gap-1.5 hover:bg-red-100"
            >
              <Square className="h-3 w-3 fill-current" />
              <span>Stop Kamera</span>
            </button>
          ) : null}
          {onClose ? (
            <button
              type="button"
              onClick={() => {
                stopCamera("idle");
                onClose();
              }}
              aria-label="Tutup kamera scanner"
              className="min-h-[40px] min-w-[40px] grid place-items-center rounded-md border border-line/30 bg-cream text-ink hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Area Kamera Viewfinder */}
      {!scanResult && !projectorResult && !submitting && !scanError ? (
        <div className="relative overflow-hidden rounded-xl border border-line/30 bg-ink aspect-[4/3] sm:aspect-video">
          <video
            ref={videoRef}
            muted
            playsInline
            className="h-full w-full object-cover"
          />

          {/* Bingkai bidik QR */}
          {cameraState === "scanning" ? (
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <div className="relative h-52 w-52 sm:h-56 sm:w-56">
                <span className="absolute left-0 top-0 h-7 w-7 border-l-4 border-t-4 border-white rounded-tl-lg" />
                <span className="absolute right-0 top-0 h-7 w-7 border-r-4 border-t-4 border-white rounded-tr-lg" />
                <span className="absolute left-0 bottom-0 h-7 w-7 border-l-4 border-b-4 border-white rounded-bl-lg" />
                <span className="absolute right-0 bottom-0 h-7 w-7 border-r-4 border-b-4 border-white rounded-br-lg" />
              </div>
            </div>
          ) : null}

          {cameraState === "starting" ? (
            <div className="absolute inset-0 grid place-items-center bg-ink/85 text-white text-sm">
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-6 w-6 animate-spin" />
                <span>Membuka kamera…</span>
              </div>
            </div>
          ) : null}

          {cameraState === "error" ? (
            <div className="absolute inset-0 grid place-items-center bg-cream p-6 text-center">
              <div className="max-w-sm space-y-3">
                <AlertCircle className="mx-auto h-8 w-8 text-red-600" />
                <p className="text-xs sm:text-sm font-semibold text-ink">
                  {cameraError || "Kamera tidak tersedia."}
                </p>
                <button
                  type="button"
                  onClick={() => void startCamera()}
                  className="min-h-[42px] px-4 py-2 rounded-md bg-ink text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Coba Buka Kamera Lagi</span>
                </button>
              </div>
            </div>
          ) : null}

          {cameraState === "scanning" ? (
            <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
              <span className="rounded-full bg-ink/75 backdrop-blur px-3 py-1.5 text-[11px] font-medium text-white">
                Arahkan ke Live QR di layar booth kampus
              </span>
              <div className="flex items-center gap-1.5">
                {torchSupported ? (
                  <button
                    type="button"
                    onClick={toggleTorch}
                    aria-label={torchOn ? "Matikan lampu kilat" : "Nyalakan lampu kilat"}
                    className={cn(
                      "min-h-[38px] min-w-[38px] grid place-items-center rounded-full backdrop-blur text-white border border-white/20",
                      torchOn ? "bg-amber-500 text-ink" : "bg-ink/75"
                    )}
                  >
                    <Flashlight className="h-4 w-4" />
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={handleSwitchCamera}
                  aria-label="Ganti kamera depan/belakang"
                  className="min-h-[38px] min-w-[38px] grid place-items-center rounded-full bg-ink/75 backdrop-blur text-white border border-white/20"
                >
                  <SwitchCamera className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : null}

          {cameraState === "idle" ? (
            <div className="absolute inset-0 grid place-items-center bg-cream p-6 text-center">
              <div className="space-y-3">
                <p className="text-xs sm:text-sm font-medium text-ink-muted">
                  Kamera sedang berhenti. Tekan tombol di bawah untuk memindai QR.
                </p>
                <button
                  type="button"
                  onClick={() => void startCamera()}
                  className="min-h-[48px] px-5 py-3 rounded-md bg-ink text-white text-sm font-semibold inline-flex items-center gap-2"
                >
                  <Camera className="h-4 w-4" />
                  <span>Mulai Kamera Scanner</span>
                </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Loading Saat Catat ke Server */}
      {submitting ? (
        <div className="rounded-xl border border-line/20 bg-cream/40 p-8 text-center">
          <Loader2 className="mx-auto h-7 w-7 animate-spin text-ink" />
          <p className="mt-3 text-sm font-semibold text-ink">
            Mencatat stempel kunjungan booth…
          </p>
        </div>
      ) : null}

      {/* Error Scan */}
      {scanError && !submitting ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 space-y-3">
          <div className="flex items-start gap-2.5 text-red-800">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold">QR Belum Dapat Dicatat</h3>
              <p className="text-xs sm:text-sm mt-1">{scanError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void startCamera()}
            className="min-h-[42px] px-4 py-2 rounded-md bg-ink text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Scan Ulang QR Booth</span>
          </button>
        </div>
      ) : null}

      {/* Hasil Scan Booth (Hijau sukses / Merah ditolak jika sudah dikunjungi) */}
      {scanResult && !submitting ? (
        <div
          className={cn(
            "rounded-xl border-2 p-5 space-y-4",
            scanResult.alreadyVisited
              ? "border-red-300 bg-red-50"
              : "border-emerald-200 bg-emerald-50/50"
          )}
        >
          <div className="flex items-start gap-3">
            <div
              className={cn(
                "grid h-10 w-10 shrink-0 place-items-center rounded-full border",
                scanResult.alreadyVisited
                  ? "bg-red-100 text-red-700 border-red-200"
                  : "bg-emerald-100 text-emerald-700 border-emerald-200"
              )}
            >
              {scanResult.alreadyVisited ? (
                <AlertCircle className="h-5 w-5" />
              ) : scanResult.completed ? (
                <Sparkles className="h-5 w-5" />
              ) : (
                <CheckCircle2 className="h-5 w-5" />
              )}
            </div>
            <div>
              <h3
                className={cn(
                  "font-display text-lg font-bold",
                  scanResult.alreadyVisited ? "text-red-900" : "text-ink"
                )}
              >
                {scanResult.alreadyVisited
                  ? `Scan Gagal — Booth ${scanResult.campusName} Sudah Dikunjungi`
                  : `Stempel Booth ${scanResult.campusName} Tercatat!`}
              </h3>
              <p
                className={cn(
                  "text-xs sm:text-sm mt-0.5",
                  scanResult.alreadyVisited ? "text-red-800" : "text-ink-muted"
                )}
              >
                {scanResult.alreadyVisited
                  ? `Anda sudah mengunjungi booth ${scanResult.campusName} sebelumnya, sehingga QR booth ini tidak dapat di-scan ulang. Kunjungi booth kampus lain (${count}/${target}).`
                  : scanResult.completed
                    ? `Target ${target} booth sudah tercapai (${count}/${target}). Tunjukkan E-Pass ke panitia!`
                    : `Progres saat ini ${count} / ${target} booth. Kunjungi ${target - count} booth lagi!`}
              </p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-ink mb-1.5">
              <span>Progres Stempel Booth</span>
              <span>
                {count} / {target} Booth
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white border border-line/20">
              <div
                className={cn(
                  "h-full transition-all duration-300",
                  scanResult.completed ? "bg-emerald-600" : "bg-ink"
                )}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => void startCamera()}
              className="min-h-[44px] px-4 py-2 rounded-md bg-ink hover:bg-ink-soft text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
            >
              <Camera className="h-4 w-4" />
              <span>Scan Booth Berikutnya</span>
            </button>
            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 py-2 rounded-md border border-line bg-white hover:bg-cream text-xs sm:text-sm font-semibold text-ink"
              >
                Lihat E-Pass
              </button>
            ) : (
              <Link
                href="/presensi"
                className="min-h-[44px] px-4 py-2 rounded-md border border-line bg-white hover:bg-cream text-xs sm:text-sm font-semibold text-ink inline-flex items-center"
              >
                Lihat E-Pass Saya →
              </Link>
            )}
          </div>
        </div>
      ) : null}

      {/* Hasil Scan QR Proyektor Kelas (Hijau sukses / Merah ditolak jika sudah presensi hari ini) */}
      {projectorResult && !submitting ? (
        <div
          className={cn(
            "rounded-xl border-2 p-5 space-y-4",
            projectorResult.alreadyCheckedIn
              ? "border-red-300 bg-red-50"
              : "border-emerald-200 bg-emerald-50/50"
          )}
        >
          <div className="flex items-start gap-3">
            <div
              className={cn(
                "grid h-10 w-10 shrink-0 place-items-center rounded-full border",
                projectorResult.alreadyCheckedIn
                  ? "bg-red-100 text-red-700 border-red-200"
                  : "bg-emerald-100 text-emerald-700 border-emerald-200"
              )}
            >
              {projectorResult.alreadyCheckedIn ? (
                <AlertCircle className="h-5 w-5" />
              ) : (
                <CheckCircle2 className="h-5 w-5" />
              )}
            </div>
            <div>
              <h3
                className={cn(
                  "font-display text-lg font-bold",
                  projectorResult.alreadyCheckedIn ? "text-red-900" : "text-ink"
                )}
              >
                {projectorResult.alreadyCheckedIn
                  ? "Presensi Gagal — Anda Sudah Presensi"
                  : "Presensi Proyektor Terverifikasi!"}
              </h3>
              <p
                className={cn(
                  "text-xs sm:text-sm mt-0.5",
                  projectorResult.alreadyCheckedIn ? "text-red-800" : "text-ink-muted"
                )}
              >
                {projectorResult.alreadyCheckedIn ? (
                  <>
                    <strong>{projectorResult.fullName}</strong> sudah tercatat presensi pada{" "}
                    <strong>{visitDayLabel(projectorResult.sessionDay)}</strong> sebelumnya. QR
                    sesi hari ini tidak dapat di-scan ulang.
                  </>
                ) : (
                  <>
                    <strong className="text-ink">{projectorResult.fullName}</strong> tercatat{" "}
                    <strong className="text-ink">
                      Hadir · {visitDayLabel(projectorResult.sessionDay)}
                    </strong>
                    {projectorResult.classLabel ? ` (${projectorResult.classLabel})` : ""}.
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => void startCamera()}
              className="min-h-[44px] px-4 py-2 rounded-md bg-ink hover:bg-ink-soft text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
            >
              <Camera className="h-4 w-4" />
              <span>Scan QR Booth</span>
            </button>
            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 py-2 rounded-md border border-line bg-white hover:bg-cream text-xs sm:text-sm font-semibold text-ink"
              >
                Lihat E-Pass
              </button>
            ) : (
              <Link
                href="/presensi"
                className="min-h-[44px] px-4 py-2 rounded-md border border-line bg-white hover:bg-cream text-xs sm:text-sm font-semibold text-ink inline-flex items-center"
              >
                Lihat E-Pass Saya →
              </Link>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
