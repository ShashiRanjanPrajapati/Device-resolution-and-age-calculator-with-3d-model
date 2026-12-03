import type { Metadata } from "next";
import { AgeCalculatorClient } from "@/components/AgeCalculatorClient";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "3D Age Calculator — Exact Age & Interactive 3D Figure",
  description:
    "Free 3D Age Calculator. Enter your date of birth to calculate your exact age in years, months, and days and explore an interactive 3D human model for your age group.",
  keywords: [
    "3D age calculator",
    "age calculator",
    "calculate age in years months days",
    "interactive 3D age calculator",
    "date of birth calculator",
    "birthday calculator",
  ],
  alternates: {
    canonical: "/age-calculator",
  },
  openGraph: {
    type: "website",
    title: "3D Age Calculator — Exact Age & Interactive 3D Figure",
    description:
      "Calculate your exact calendar age in years, months, and days and preview an interactive 3D figure matching your age group.",
    url: "/age-calculator",
  },
  twitter: {
    card: "summary_large_image",
    title: "3D Age Calculator — Exact Age & Interactive 3D Figure",
    description:
      "Calculate your exact calendar age in years, months, and days with an interactive 3D human model.",
  },
};

const FAQS = [
  {
    question: "How does the 3D Age Calculator work?",
    answer:
      "Enter your date of birth and click Calculate age. The tool computes your exact calendar age in years, months, and days using your local calendar date and renders an interactive 3D figure matching your age stage.",
  },
  {
    question: "Which age groups have 3D models?",
    answer:
      "The 3D Age Calculator includes seven distinct 3D stages: Infant (under 1 year), Toddler (1–2 years), Young child (3–5 years), School-age child (6–12 years), Teenager (13–17 years), Adult (18–64 years), and Older adult (65+ years).",
  },
  {
    question: "How are leap-year and February 29 birthdays handled?",
    answer:
      "Calendar anniversaries in shorter months—such as February 29 in non-leap years or month-end dates like January 31—are clamped to the last day of that month so age progression stays accurate.",
  },
  {
    question: "Is my date of birth stored or sent to a server?",
    answer:
      "No. All age calculations and 3D rendering happen locally in your browser. Your date of birth is never saved to storage or sent over the network.",
  },
] as const;

export default function AgeCalculatorPage() {
  const siteUrl = getSiteUrl().origin;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "3D Age Calculator",
        url: `${siteUrl}/age-calculator`,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        description:
          "Interactive 3D Age Calculator that computes exact calendar age in years, months, and days with an age-appropriate 3D human model.",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        featureList: [
          "Exact calendar age in years, months, and days",
          "Interactive 3D human figure across 7 age stages",
          "Orbit and zoom 3D controls",
          "Leap-year and month-end date support",
          "100% client-side privacy",
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };

  return (
    <main className="min-h-full bg-[#0f1115] text-neutral-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <header className="pb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-50 sm:text-3xl">
            3D Age Calculator
          </h1>
          <p className="mt-1.5 text-sm text-neutral-400">
            Calculate your exact calendar age in years, months, and days with an
            interactive 3D figure.
          </p>
        </header>

        <AgeCalculatorClient />

        {/* Clean below-the-fold documentation & FAQ for search indexing */}
        <section
          aria-labelledby="age-faq-heading"
          className="mt-14 border-t border-white/[0.06] pt-10"
        >
          <h2
            id="age-faq-heading"
            className="text-base font-semibold tracking-tight text-neutral-200"
          >
            About the 3D Age Calculator
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-neutral-400">
            This 3D Age Calculator computes your exact calendar age in years,
            months, and days directly in your browser without timezone or
            daylight-saving drift, and pairs the result with a rotatable,
            zoomable 3D human model tailored to your life stage.
          </p>

          <dl className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {FAQS.map((item) => (
              <div
                key={item.question}
                className="rounded-xl bg-[#16181d] p-5"
              >
                <dt className="text-sm font-medium text-neutral-100">
                  {item.question}
                </dt>
                <dd className="mt-2 text-xs leading-relaxed text-neutral-400">
                  {item.answer}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </main>
  );
}
