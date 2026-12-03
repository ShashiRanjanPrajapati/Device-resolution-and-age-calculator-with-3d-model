"use client";

import { useState } from "react";
import { Check, ChevronDown, Copy, RefreshCw } from "lucide-react";
import { DeviceStage3D } from "@/components/DeviceStage3D";
import { useDisplayTelemetry } from "@/lib/display-telemetry";

function formatGamut(gamut: string): string {
  if (gamut === "p3") return "Display P3";
  if (gamut === "rec2020") return "Rec. 2020";
  if (gamut === "srgb") return "sRGB";
  return "Standard";
}

function formatPointer(pointer: string): string {
  if (pointer === "fine") return "Fine (Mouse / Trackpad)";
  if (pointer === "coarse") return "Coarse (Touch)";
  return "None";
}

function formatPixelRatio(dpr: number): string {
  if (Number.isInteger(dpr)) return String(dpr);
  return dpr.toFixed(2).replace(/\.?0+$/, "");
}

export default function Home() {
  const { telemetry, isMeasuringHz, remeasureRefreshRate } =
    useDisplayTelemetry();
  const [copied, setCopied] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  async function handleCopyReport() {
    if (!telemetry) return;
    const report = {
      viewportCssPx: `${telemetry.viewportWidth} × ${telemetry.viewportHeight}`,
      screenCssPx: `${telemetry.screenWidth} × ${telemetry.screenHeight}`,
      estimatedPhysicalPx: `${telemetry.physicalWidth} × ${telemetry.physicalHeight}`,
      devicePixelRatio: telemetry.pixelRatio,
      aspectRatio: telemetry.aspectRatioLabel,
      orientation: telemetry.orientation,
      tailwindBreakpoint: telemetry.tailwindBreakpoint,
      refreshRateHz: telemetry.refreshRateHz,
      colorGamut: telemetry.colorGamut,
      hdrSupported: telemetry.hdrSupported,
      colorDepthBits: telemetry.colorDepth,
      pointerType: telemetry.pointerType,
      touchPoints: telemetry.touchPoints,
    };

    try {
      await navigator.clipboard.writeText(JSON.stringify(report, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  }

  return (
    <main className="min-h-screen bg-[#0f1115] text-neutral-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* Header */}
        <header className="flex flex-col gap-4 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-neutral-50 sm:text-3xl">
              Device Resolution Checker
            </h1>
            <p className="mt-1.5 text-sm text-neutral-400">
              Live viewport, screen, and hardware display measurements.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopyReport}
            disabled={!telemetry}
            className="inline-flex w-fit items-center gap-2 rounded-lg bg-[#181a20] px-3.5 py-2 text-xs font-medium text-neutral-200 transition hover:bg-[#20232b] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70 disabled:opacity-40"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-blue-300" />
                <span>Copied specs</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-neutral-400" />
                <span>Copy specs</span>
              </>
            )}
          </button>
        </header>

        {telemetry ? (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left: 3D Preview + Controls below */}
            <section className="lg:col-span-7">
              <DeviceStage3D telemetry={telemetry} />
            </section>

            {/* Right: Clean Readings Panel */}
            <section className="rounded-2xl bg-[#16181d] p-6 lg:col-span-5">
              {/* Primary Measurements: Viewport & Screen size */}
              <div className="space-y-6">
                <div>
                  <div className="text-xs font-medium text-neutral-400">
                    Viewport (CSS px)
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
                    <span className="text-3xl font-semibold tracking-tight text-neutral-50 sm:text-4xl">
                      {telemetry.viewportWidth} × {telemetry.viewportHeight}
                    </span>
                    <span className="text-sm text-neutral-500">CSS px</span>
                  </div>
                </div>

                <div>
                  <div className="text-xs font-medium text-neutral-400">
                    Screen size (CSS px)
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
                    <span className="text-3xl font-semibold tracking-tight text-neutral-50 sm:text-4xl">
                      {telemetry.screenWidth} × {telemetry.screenHeight}
                    </span>
                    <span className="text-sm text-neutral-500">CSS px</span>
                  </div>
                </div>
              </div>

              {/* Compact Secondary Rows */}
              <dl className="mt-7 divide-y divide-white/[0.06] border-t border-white/[0.06] text-sm">
                <div className="flex items-center justify-between py-3">
                  <dt className="text-neutral-400">
                    Estimated physical resolution
                  </dt>
                  <dd className="font-medium tabular-nums text-neutral-100">
                    {telemetry.physicalWidth} × {telemetry.physicalHeight}{" "}
                    <span className="font-normal text-neutral-500">px</span>
                  </dd>
                </div>

                <div className="flex items-center justify-between py-3">
                  <dt className="text-neutral-400">Pixel ratio</dt>
                  <dd className="font-medium tabular-nums text-neutral-100">
                    {formatPixelRatio(telemetry.pixelRatio)}
                    <span className="font-normal text-neutral-500">×</span>
                  </dd>
                </div>

                <div className="flex items-center justify-between py-3">
                  <dt className="text-neutral-400">Refresh rate</dt>
                  <dd className="flex items-center gap-2 font-medium tabular-nums text-neutral-100">
                    {telemetry.refreshRateHz ? (
                      <span>
                        {telemetry.refreshRateHz}{" "}
                        <span className="font-normal text-neutral-500">Hz</span>
                      </span>
                    ) : (
                      <span className="text-neutral-400">Measuring…</span>
                    )}
                    <button
                      type="button"
                      onClick={remeasureRefreshRate}
                      aria-label="Re-measure refresh rate"
                      title="Re-measure refresh rate"
                      className="rounded p-1 text-neutral-500 transition hover:bg-white/5 hover:text-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${isMeasuringHz ? "animate-spin text-blue-300" : ""}`}
                      />
                    </button>
                  </dd>
                </div>
              </dl>

              {/* Expandable Display Details */}
              <div className="mt-2 border-t border-white/[0.06] pt-3">
                <button
                  type="button"
                  aria-expanded={detailsOpen}
                  onClick={() => setDetailsOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between rounded-lg py-2 text-left text-xs font-medium text-neutral-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70"
                >
                  <span>Display details</span>
                  <ChevronDown
                    className={`h-4 w-4 text-neutral-500 transition-transform ${detailsOpen ? "rotate-180" : ""
                      }`}
                  />
                </button>

                {detailsOpen && (
                  <div className="mt-3 space-y-5 pb-1 text-xs">
                    {/* Color & Panel */}
                    <div>
                      <h2 className="font-medium text-neutral-500">Color</h2>
                      <dl className="mt-2 divide-y divide-white/[0.05]">
                        <div className="flex items-center justify-between py-2">
                          <dt className="text-neutral-400">Color gamut</dt>
                          <dd className="text-neutral-200">
                            {formatGamut(telemetry.colorGamut)}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between py-2">
                          <dt className="text-neutral-400">Dynamic range</dt>
                          <dd className="text-neutral-200">
                            {telemetry.hdrSupported ? "HDR" : "Standard (SDR)"}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between py-2">
                          <dt className="text-neutral-400">Color depth</dt>
                          <dd className="tabular-nums text-neutral-200">
                            {telemetry.colorDepth}{" "}
                            <span className="text-neutral-500">bit</span>
                          </dd>
                        </div>
                        <div className="flex items-center justify-between py-2">
                          <dt className="text-neutral-400">Color scheme</dt>
                          <dd className="text-neutral-200">
                            {telemetry.prefersDark ? "Dark" : "Light"}
                            {telemetry.reducedMotion ? " · Reduced motion" : ""}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {/* Input and orientation */}
                    <div>
                      <h2 className="font-medium text-neutral-500">
                        Input and orientation
                      </h2>
                      <dl className="mt-2 divide-y divide-white/[0.05]">
                        <div className="flex items-center justify-between py-2">
                          <dt className="text-neutral-400">Orientation</dt>
                          <dd className="capitalize tabular-nums text-neutral-200">
                            {telemetry.orientation}{" "}
                            <span className="text-neutral-500">
                              ({telemetry.aspectRatioLabel})
                            </span>
                          </dd>
                        </div>
                        <div className="flex items-center justify-between py-2">
                          <dt className="text-neutral-400">
                            Available screen
                          </dt>
                          <dd className="tabular-nums text-neutral-200">
                            {telemetry.availWidth} × {telemetry.availHeight}{" "}
                            <span className="text-neutral-500">CSS px</span>
                          </dd>
                        </div>
                        <div className="flex items-center justify-between py-2">
                          <dt className="text-neutral-400">Primary pointer</dt>
                          <dd className="text-neutral-200">
                            {formatPointer(telemetry.pointerType)}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between py-2">
                          <dt className="text-neutral-400">Touch and hover</dt>
                          <dd className="tabular-nums text-neutral-200">
                            {telemetry.touchPoints}{" "}
                            <span className="text-neutral-500">pts</span> ·{" "}
                            {telemetry.hoverSupported ? "Hover" : "No hover"}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between py-2">
                          <dt className="text-neutral-400">Breakpoint</dt>
                          <dd className="tabular-nums text-neutral-200">
                            {telemetry.tailwindBreakpoint}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>
        ) : (
          <div
            role="status"
            className="flex h-[480px] items-center justify-center rounded-2xl bg-[#14161a] text-sm text-neutral-400"
          >
            Reading display dimensions…
          </div>
        )}
      </div>
    </main>
  );
}
