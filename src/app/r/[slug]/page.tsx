
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { validateWorkloadLines } from "@/lib/intake-validation";
import { analyzeWorkload } from "@/lib/engine";
export const instant = false;

interface PublicReportPageProps {
  params: Promise<{ slug: string }>;
}

const currency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);

async function getReport(slug: string) {
  const { data, error } = await supabaseAdmin
    .from("reports")
    .select("workloads, created_at")
    .eq("slug", slug)
    .single();

  if (error || !data) return null;

  const validation = validateWorkloadLines(data.workloads);

  if (!validation.success || !validation.data) return null;

  return {
    workloads: validation.data,
    createdAt: data.created_at,
  };
}

export async function generateMetadata({
  params,
}: PublicReportPageProps): Promise<Metadata> {
  const { slug } = await params;
  const report = await getReport(slug);

  if (!report) {
    return { title: "Report not found | TokenTrim" };
  }

  const analysis = analyzeWorkload(report.workloads);
  const savings = currency(analysis.savingsMonthly);

  return {
    title: "LLM Cost Optimization Report | TokenTrim",
    description: `See how much your LLM workloads could save. Potential monthly savings: ${savings}.`,
    openGraph: {
      title: "Your LLM Cost Optimization Report",
      description: `Potential monthly savings of ${savings} with TokenTrim.`,
      type: "website",
      images: [
        {
          url: `/r/${slug}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: `TokenTrim report showing ${savings} potential monthly savings`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Your LLM Cost Optimization Report",
      description: `Potential monthly savings of ${savings} with TokenTrim.`,
      images: [`/r/${slug}/opengraph-image`],
    },
  };
}

export default async function PublicReportPage({
  params,
}: PublicReportPageProps) {
  const { slug } = await params;
  const report = await getReport(slug);

  if (!report) {
    notFound();
  }

  const workloads = report.workloads;
  const analysis = analyzeWorkload(workloads);

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-12">
      <div className="mx-auto max-w-4xl space-y-8">
        <header className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">
            TokenTrim · Shared report
          </p>
          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            Your LLM cost optimization report
          </h1>
          <p className="text-slate-600">
            A breakdown of your workload and its potential optimization
            savings, calculated using TokenTrim&apos;s pricing engine.
          </p>
        </header>

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border bg-white p-6">
            <p className="text-sm text-slate-500">Current monthly cost</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {currency(analysis.baselineMonthly)}
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-6">
            <p className="text-sm text-slate-500">Optimized monthly cost</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {currency(analysis.optimisedMonthly)}
            </p>
          </div>

          <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-6">
            <p className="text-sm text-indigo-700">
              Potential monthly savings
            </p>
            <p className="mt-2 text-2xl font-bold text-indigo-700">
              {currency(analysis.savingsMonthly)}
            </p>
            <p className="mt-1 text-sm text-indigo-600">
              {currency(analysis.savingsAnnual)} annually
            </p>
          </div>
        </section>

        <section className="rounded-2xl border bg-white p-6">
          <h2 className="text-xl font-bold text-slate-900">
            Workload breakdown
          </h2>

          <div className="mt-5 space-y-4">
            {analysis.lines.map((line, index) => (
              <div
                key={line.lineId}
                className="rounded-xl border border-slate-200 p-4"
              >
                <p className="font-semibold text-slate-900">
                  Workload {index + 1}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Model: {line.currentModelId}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-slate-500">Current cost</p>
                    <p className="font-semibold">
                      {currency(line.baselineMonthly)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Optimized cost</p>
                    <p className="font-semibold text-emerald-700">
                      {currency(line.optimisedMonthly)}
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-sm font-medium text-indigo-700">
                  Savings: {currency(line.savingsMonthly)}/month
                </p>
              </div>
            ))}
          </div>
        </section>

        <footer className="border-t border-slate-200 pt-5 text-sm text-slate-500">
          Generated by TokenTrim. Estimates are based on listed pricing and
          modeled optimization assumptions; actual savings may vary.
        </footer>
      </div>
    </main>
  );
}
