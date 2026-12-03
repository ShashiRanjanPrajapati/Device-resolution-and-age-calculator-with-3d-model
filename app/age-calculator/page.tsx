"use client";

import { useEffect, useState } from "react";
import { AgeHumanStage3D } from "@/components/AgeHumanStage3D";
import {
  type AgeCalculationResult,
  calculateCalendarAge,
  getLocalToday,
  parseCalendarDate,
} from "@/lib/age-calculator";

function formatIsoDate(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export default function AgeCalculatorPage() {
  const [dobInput, setDobInput] = useState("");
  const [maxDate, setMaxDate] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AgeCalculationResult | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const today = getLocalToday();
      setMaxDate(formatIsoDate(today.year, today.month, today.day));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!dobInput.trim()) {
      setError("Please enter a date of birth.");
      setResult(null);
      return;
    }

    const parsedDob = parseCalendarDate(dobInput);
    if (!parsedDob) {
      setError("Please enter a valid calendar date.");
      setResult(null);
      return;
    }

    const currentToday = getLocalToday();
    const calculation = calculateCalendarAge(parsedDob, currentToday);
    if (!calculation.ok) {
      setError(calculation.error);
      setResult(null);
      return;
    }

    setError(null);
    setResult(calculation.result);
  }

  return (
    <main className="min-h-full bg-[#0f1115] text-neutral-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <header className="pb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-50 sm:text-3xl">
            Age Calculator
          </h1>
          <p className="mt-1.5 text-sm text-neutral-400">
            Calculate your exact calendar age in years, months, and days.
          </p>
        </header>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left on desktop; Input -> Result stacked first on mobile */}
          <section className="flex flex-col gap-6 lg:col-span-5">
            {/* Input Card */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl bg-[#16181d] p-6"
            >
              <label
                htmlFor="dob"
                className="block text-xs font-medium text-neutral-300"
              >
                Date of birth
              </label>

              <div className="mt-2.5 flex flex-col gap-3 sm:flex-row sm:items-center">
                <input
                  id="dob"
                  name="dob"
                  type="date"
                  value={dobInput}
                  max={maxDate}
                  onChange={(e) => setDobInput(e.target.value)}
                  aria-invalid={error ? "true" : undefined}
                  aria-describedby={error ? "dob-error" : undefined}
                  className="w-full rounded-lg bg-[#0f1115] px-3.5 py-2.5 text-sm tabular-nums text-neutral-100 ring-1 ring-white/10 transition focus:outline-none focus:ring-2 focus:ring-blue-400/70 [color-scheme:dark]"
                />

                <button
                  type="submit"
                  className="shrink-0 rounded-lg bg-blue-500/20 px-4 py-2.5 text-sm font-medium text-blue-300 transition hover:bg-blue-500/30 hover:text-blue-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70"
                >
                  Calculate age
                </button>
              </div>

              {error && (
                <p
                  id="dob-error"
                  role="alert"
                  className="mt-3 text-xs font-medium text-red-400"
                >
                  {error}
                </p>
              )}

              <p className="mt-3 text-xs text-neutral-500">
                Calculated locally in your browser. Nothing is stored or sent.
              </p>
            </form>

            {/* Result Card */}
            {result && (
              <div
                aria-live="polite"
                className="rounded-2xl bg-[#16181d] p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-neutral-400">
                    Calculated age
                  </span>
                  <span className="text-xs font-medium text-blue-300">
                    {result.ageGroup.label}
                  </span>
                </div>

                <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums text-neutral-50 sm:text-4xl">
                  {result.formatted}
                </p>

                <dl className="mt-6 divide-y divide-white/[0.06] border-t border-white/[0.06] text-sm">
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-neutral-400">Age group</dt>
                    <dd className="text-neutral-200">
                      {result.ageGroup.label}{" "}
                      <span className="text-neutral-500">
                        ({result.ageGroup.rangeLabel})
                      </span>
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-neutral-400">Birthday today</dt>
                    <dd className="text-neutral-200">
                      {result.isBirthdayToday ? "Yes" : "No"}
                    </dd>
                  </div>
                </dl>
              </div>
            )}
          </section>

          {/* Right on desktop; third in stack on mobile */}
          <section className="lg:col-span-7">
            {result ? (
              <AgeHumanStage3D ageGroup={result.ageGroup} />
            ) : (
              <div className="flex h-[380px] flex-col items-center justify-center rounded-2xl bg-[#14161a] p-6 text-center sm:h-[460px]">
                <p className="text-sm font-medium text-neutral-300">
                  3D figure preview
                </p>
                <p className="mt-1.5 max-w-xs text-xs text-neutral-500">
                  Enter a date of birth and select Calculate age to view an
                  age-appropriate 3D figure.
                </p>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
