
"use client";

import { useMemo, useState } from "react";
import {
  analyzeWorkload,
  recommendModels,
} from "../lib/engine";
import type { WorkloadLine } from "../lib/workload";

interface ResultsDashboardProps {
  workloads: WorkloadLine[];
}

const currency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);

const leverLabels = [
  { key: "downgrade", label: "Model downgrading" },
  { key: "routing", label: "Intelligent routing" },
  { key: "caching", label: "Prompt caching" },
  { key: "batch", label: "Batch processing" },
  { key: "committed", label: "Committed capacity" },
] as const;

export default function ResultsDashboard({
  workloads,
}: ResultsDashboardProps) {
  const [analyzedWorkloads, setAnalyzedWorkloads] = useState<WorkloadLine[] | null>(null);
const [error, setError] = useState("");
const [shareUrl, setShareUrl] = useState("");
const [sharing, setSharing] = useState(false);
const [shareError, setShareError] = useState("");
const [copied, setCopied] = useState(false);
const [leadEmail, setLeadEmail] = useState("");
const [leadCompany, setLeadCompany] = useState("");
const [leadRole, setLeadRole] = useState("");
const [leadSpendBand, setLeadSpendBand] = useState("");
const [leadSubmitting, setLeadSubmitting] = useState(false);
const [leadMessage, setLeadMessage] = useState("");
const [leadError, setLeadError] = useState("");
const [showLeadForm, setShowLeadForm] = useState(false);
const [priceAlertOptIn, setPriceAlertOptIn] = useState(false);
const isOutdated =
  analyzedWorkloads !== null &&
  JSON.stringify(workloads) !== JSON.stringify(analyzedWorkloads);

  const results = useMemo(() => {
    if (!analyzedWorkloads || analyzedWorkloads.length === 0) return null;

    try {
      return {
        analysis: analyzeWorkload(analyzedWorkloads),
recommendations: analyzedWorkloads.map((line) => ({
          line,
          models: recommendModels(line, 3),
        })),
      };
    } catch {
      return null;
    }
  }, [analyzedWorkloads]);

function runAnalysis() {
  setError("");

  try {
    if (workloads.length === 0) {
      setError("Add at least one workload before analysing.");
      return;
    }

    analyzeWorkload(workloads);
    setAnalyzedWorkloads([...workloads]);
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "Unable to analyse your workloads.",
    );
  }
}

async function createShareableReport() {
  if (!analyzedWorkloads || isOutdated) {
    setShareError("Please analyse your latest workloads first.");
    return;
  }

  setSharing(true);
  setShareError("");
  setShareUrl("");

  try {
    const response = await fetch("/api/report", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        workloads: analyzedWorkloads,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.slug) {
      throw new Error(data.error || "Could not create your report.");
    }

    setShareUrl(`${window.location.origin}/r/${data.slug}`);
    setShowLeadForm(true);
  } catch (err) {
    setShareError(
      err instanceof Error
        ? err.message
        : "Unable to create a shareable report.",
    );
  } finally {
    setSharing(false);
  }
}
async function submitLead(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();

  setLeadSubmitting(true);
  setLeadMessage("");
  setLeadError("");

  try {
    const reportSlug = shareUrl.split("/r/").pop();

    const response = await fetch("/api/lead", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: leadEmail,
        company: leadCompany,
        role: leadRole,
        spendBand: leadSpendBand,
        reportSlug,
        priceAlertOptIn,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not submit your details.");
    }

    setLeadMessage("Thanks! Your details have been submitted.");
    setLeadEmail("");
    setLeadCompany("");
    setLeadRole("");
    setLeadSpendBand("");
  } catch (err) {
    setLeadError(
      err instanceof Error
        ? err.message
        : "Something went wrong. Please try again.",
    );
  } finally {
    setLeadSubmitting(false);
  }
}

  const analysis = results?.analysis;
  const maximumLever = analysis
    ? Math.max(...Object.values(analysis.levers), 0)
    : 0;

  return (
    <section className="mt-10 space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Cost analysis
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Calculate your potential savings using deterministic pricing
              and optimization rules.
            </p>
          </div>

          <button
            type="button"
            onClick={runAnalysis}
            className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            {analyzedWorkloads ? "Re-analyze workloads" : "Analyze workloads"}
          </button>
        </div>
        {isOutdated && (
  <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
    Your workloads have changed. These results show your previous analysis.
    Click Re-analyze workloads to update them.
  </p>
)}
        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}
      </div>

      {!analysis && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-2xl">
            $
          </div>
          <h3 className="mt-4 font-semibold text-slate-900">
            Your savings report starts here
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            Add your workloads and click Analyze workloads to see your
            current spending, optimization opportunities and alternative
            models.
          </p>
        </div>
      )}

      {analysis && results && (
        <>
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-6">
  <h3 className="text-lg font-bold text-slate-900">
    Share your optimization report
  </h3>

  <p className="mt-1 text-sm text-slate-600">
    Create a public link to your results without exposing personal information.
  </p>

  <button
    type="button"
    onClick={createShareableReport}
    disabled={sharing || isOutdated}
    className="mt-4 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
  >
    {sharing ? "Creating report..." : "Generate shareable link"}
  </button>

  {shareError && (
    <p role="alert" className="mt-3 text-sm text-red-700">
      {shareError}
    </p>
  )}

  {shareUrl && (
    <div className="mt-4 space-y-2">
      <p className="text-sm font-medium text-emerald-700">
        Your report is ready!
      </p>
      <div className="flex flex-wrap gap-2">
        <input
          aria-label="Shareable report URL"
          readOnly
          value={shareUrl}
          className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
        />
       <button
  type="button"
  onClick={async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setShareError("Could not copy the link. Please copy it manually.");
    }
  }}
  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-md active:translate-y-0 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
>
  {copied ? "✓ Copied!" : "Copy link"}
</button>
      </div>
    </div>
  )}
</div>
{shareUrl && showLeadForm && (
  <section className="rounded-2xl border border-slate-200 bg-white p-6">
    <h3 className="text-xl font-bold text-slate-900">
      Get more from your AI infrastructure
    </h3>

    <p className="mt-2 text-sm text-slate-600">
      Leave your details to discuss your optimization opportunities and
      receive your report.
    </p>

    <form onSubmit={submitLead} className="mt-5 space-y-4">
      <div>
        <label htmlFor="lead-email" className="mb-1 block text-sm font-medium text-slate-700">
          Work email *
        </label>
        <input
          id="lead-email"
          type="email"
          required
          maxLength={254}
          value={leadEmail}
          onChange={(event) => setLeadEmail(event.target.value)}
          placeholder="you@company.com"
          className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="lead-company" className="mb-1 block text-sm font-medium text-slate-700">
            Company (optional)
          </label>
          <input
            id="lead-company"
            type="text"
            maxLength={100}
            value={leadCompany}
            onChange={(event) => setLeadCompany(event.target.value)}
            placeholder="Company name"
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div>
          <label htmlFor="lead-role" className="mb-1 block text-sm font-medium text-slate-700">
            Your role (optional)
          </label>
          <input
            id="lead-role"
            type="text"
            maxLength={100}
            value={leadRole}
            onChange={(event) => setLeadRole(event.target.value)}
            placeholder="e.g. Engineering Lead"
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>
      </div>
       <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
  <input
    id="price-alert-opt-in"
    type="checkbox"
    checked={priceAlertOptIn}
    onChange={(event) => setPriceAlertOptIn(event.target.checked)}
    className="mt-1 h-4 w-4 accent-amber-700"
  />

  <label
    htmlFor="price-alert-opt-in"
    className="text-sm leading-5 text-slate-700"
  >
    I&apos;d like to receive updates when LLM model prices drop or better
    cost-saving alternatives become available.
  </label>
</div>
      <div>
        <label htmlFor="lead-spend" className="mb-1 block text-sm font-medium text-slate-700">
          Monthly LLM spend (optional)
        </label>
        <select
          id="lead-spend"
          value={leadSpendBand}
          onChange={(event) => setLeadSpendBand(event.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        >
          <option value="">Select a spend range</option>
          <option value="Under $500">Under $500</option>
          <option value="$500–$1,000">$500–$1,000</option>
          <option value="$1,000–$5,000">$1,000–$5,000</option>
          <option value="$5,000–$10,000">$5,000–$10,000</option>
          <option value="$10,000+">$10,000+</option>
        </select>
      </div>

      <button
        type="submit"
        disabled={leadSubmitting}
        className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-md active:translate-y-0 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {leadSubmitting ? "Submitting..." : "Submit details"}
      </button>

      {leadMessage && (
        <p role="status" className="text-sm font-medium text-emerald-700">
          {leadMessage}
        </p>
      )}

      {leadError && (
        <p role="alert" className="text-sm text-red-700">
          {leadError}
        </p>
      )}
    </form>
  </section>
)}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric
              label="Current monthly spend"
              value={currency(analysis.baselineMonthly)}
              description="Before optimization"
            />
            <Metric
              label="Optimized monthly spend"
              value={currency(analysis.optimisedMonthly)}
              description="After modeled optimizations"
            />
            <Metric
              label="Potential monthly savings"
              value={currency(analysis.savingsMonthly)}
              description="Estimated monthly reduction"
              positive={analysis.savingsMonthly > 0}
            />
            <Metric
              label="Potential annual savings"
              value={currency(analysis.savingsAnnual)}
              description="Monthly savings × 12"
              positive={analysis.savingsAnnual > 0}
            />
          </div>
          {analysis.savingsMonthly > 1000 && (
  <section className="rounded-2xl border border-indigo-200 bg-indigo-50 p-7">
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="max-w-xl">
        <p className="text-sm font-bold uppercase tracking-wider text-indigo-700">
          Significant optimization opportunity
        </p>

        <h3 className="mt-2 text-2xl font-bold text-slate-900">
          Saving over $1,000 every month?
        </h3>

        <p className="mt-2 text-sm leading-6 text-slate-600">
          Your workload has substantial optimization potential. Explore how
          Meterline can help you manage and optimize your AI infrastructure
          spend.
        </p>
      </div>

      <button
  type="button"
  onClick={async () => {
    setShowLeadForm(true);

    if (!shareUrl) {
      await createShareableReport();
    }

    window.setTimeout(() => {
      document
        .getElementById("lead-email")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 300);
  }}
  className="inline-flex shrink-0 items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
>
  Request a Meterline conversation →
</button>
    </div>
  </section>
)}

          {analysis.baselineMonthly > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-semibold text-slate-900">
                  Overall cost reduction
                </h3>
                <span className="text-2xl font-bold text-indigo-600">
                  {(
                    (analysis.savingsMonthly /
                      analysis.baselineMonthly) *
                    100
                  ).toFixed(1)}
                  %
                </span>
              </div>
              <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-indigo-600"
                  style={{
                    width: `${Math.max(
                      0,
                      Math.min(
                        100,
                        (analysis.savingsMonthly /
                          analysis.baselineMonthly) *
                          100,
                      ),
                    )}%`,
                  }}
                />
              </div>
            </div>
          )}

          {analysis.savingsMonthly < 50 && (
  <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
    <p className="text-sm font-bold uppercase tracking-wider text-amber-800">
      Your workload is already cost-efficient
    </p>

    <h3 className="mt-2 text-xl font-bold text-slate-900">
      Not every workload needs optimization.
    </h3>

    <p className="mt-2 text-sm leading-6 text-slate-700">
      Based on our current pricing and optimization assumptions, your
      estimated savings are {currency(Math.max(0, analysis.savingsMonthly))}
      per month. There may not be a meaningful cost reduction available
      right now.
    </p>

    <p className="mt-3 text-sm text-slate-700">
      Want to hear when model prices change or better alternatives become
      available?
    </p>

    <div className="mt-5">
      <button
        type="button"
        onClick={async () => {
  setShowLeadForm(true);

  if (!shareUrl) {
    await createShareableReport();
  }

  window.setTimeout(() => {
    document
      .getElementById("lead-email")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, 300);
}}
        className="rounded-xl bg-amber-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-800 hover:shadow-md active:translate-y-0 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2"
      >
        Tell me when prices drop
      </button>
    </div>
  </section>
)}

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="text-lg font-semibold text-slate-900">
              Savings by optimization lever
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Estimated contribution of each optimization strategy.
            </p>

            <div className="mt-6 space-y-5">
              {leverLabels.map((lever) => {
                const amount = analysis.levers[lever.key];
                const width =
                  maximumLever > 0
                    ? (amount / maximumLever) * 100
                    : 0;

                return (
                  <div key={lever.key}>
                    <div className="mb-2 flex justify-between gap-3 text-sm">
                      <span className="font-medium text-slate-700">
                        {lever.label}
                      </span>
                      <span className="font-semibold text-slate-900">
                        {currency(amount)}
                      </span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-500"
                        style={{ width: `${width}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="text-lg font-semibold text-slate-900">
              Workload breakdown
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              See how each workload contributes to your overall costs.
            </p>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-3 py-3">Workload</th>
                    <th className="px-3 py-3">Current spend</th>
                    <th className="px-3 py-3">Optimized spend</th>
                    <th className="px-3 py-3">Savings</th>
                  </tr>
                </thead>
                <tbody>
                  {analysis.lines.map((line, index) => (
                    <tr
                      key={line.lineId}
                      className="border-b border-slate-100 last:border-0"
                    >
                      <td className="px-3 py-4 font-medium text-slate-800">
                        Workload {index + 1}
                      </td>
                      <td className="px-3 py-4 text-slate-600">
                        {currency(line.baselineMonthly)}
                      </td>
                      <td className="px-3 py-4 text-slate-600">
                        {currency(line.optimisedMonthly)}
                      </td>
                      <td className="px-3 py-4 font-semibold text-emerald-700">
                        {currency(line.savingsMonthly)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Cheaper model alternatives
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Up to three lower-cost alternatives for each workload,
                subject to the selected quality requirement.
              </p>
            </div>

            {results.recommendations.map(
              ({ line, models }, index) => (
                <div
                  key={line.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <h4 className="font-semibold text-slate-900">
                    Workload {index + 1}
                  </h4>

                  {models.length === 0 ? (
                    <p className="mt-3 text-sm text-slate-500">
                      No cheaper verified-tier alternatives were found
                      for this workload.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-4">
                      {models.map((model, modelIndex) => (
                        <div
                          key={model.catalogId}
                          className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                        >
                          <div className="flex flex-wrap justify-between gap-3">
                            <div>
                              <p className="text-xs font-semibold text-indigo-600">
                                ALTERNATIVE {modelIndex + 1}
                              </p>
                              <h5 className="mt-1 font-semibold text-slate-900">
                                {model.name}
                              </h5>
                              <p className="mt-1 text-xs capitalize text-slate-500">
                                {model.provider} · Tier {model.tier}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-slate-900">
                                {currency(model.estimatedMonthlyCost)}
                              </p>
                              <p className="mt-1 text-xs font-semibold text-emerald-700">
                                Save {currency(model.savingsMonthly)} / month vs. optimized current model
                              </p>
                            </div>
                          </div>

                          <p className="mt-3 text-xs leading-5 text-slate-600">
                            {model.qualityTradeoff}
                          </p>

                          <p className="mt-2 text-xs text-slate-500">
                            Input: ${model.inputPerM} / 1M tokens · Output:
                            ${model.outputPerM} / 1M tokens
                          </p>

                          <a
                            href={model.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-block text-xs font-semibold text-indigo-600 hover:underline"
                          >
                            View pricing source ↗
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ),
            )}
          </div>

          <div className="rounded-xl bg-slate-100 p-4 text-xs leading-6 text-slate-600">
            <strong>Modeling assumptions:</strong> Estimates use the
            catalogued list prices, a 90% cache hit rate on repeated
            prefixes, provider batch discounts where available, and a
            modeled 20% committed-capacity discount. Actual savings depend
            on provider eligibility, workload behavior, and contract terms.
            Recommendations are estimates, not guarantees.
          </div>
        </>
      )}
    </section>
  );
}

function Metric({
  label,
  value,
  description,
  positive = false,
}: {
  label: string;
  value: string;
  description: string;
  positive?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p
        className={`mt-3 text-2xl font-bold ${
          positive ? "text-emerald-700" : "text-slate-900"
        }`}
      >
        {value}
      </p>
      <p className="mt-2 text-xs text-slate-500">{description}</p>
    </div>
  );
}
