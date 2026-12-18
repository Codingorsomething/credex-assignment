
"use client";

import { useState } from "react";
import WorkloadForm from "../components/WorkloadForm";
import ResultsDashboard from "../components/ResultsDashboard";
import type { WorkloadLine } from "../lib/workload";

export default function Home() {
  const [workloads, setWorkloads] = useState<WorkloadLine[]>([]);

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Navigation */}
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
              T
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              TokenTrim
            </span>
          </div>

          <span className="rounded-full bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700">
            LLM Cost Optimizer
          </span>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-6 pb-10 pt-16">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">
            Know where every AI dollar goes
          </p>

          <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight text-slate-950 sm:text-5xl">
  Smarter models.
  <span className="text-indigo-600"> Lower AI costs.</span>
</h1>

          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">
  Your most expensive AI model isn&apos;t always the right one. Analyse your
  workloads, compare alternatives across leading providers and discover
  practical ways to reduce API spending while meeting your quality needs.
</p>

          <div className="mt-8 flex flex-wrap gap-3 text-xs font-medium text-slate-600">
            <span className="rounded-full border border-slate-200 bg-white px-4 py-2">
              6 API providers
            </span>
            <span className="rounded-full border border-slate-200 bg-white px-4 py-2">
              16 models
            </span>
            <span className="rounded-full border border-slate-200 bg-white px-4 py-2">
              Data stays in your browser
            </span>
          </div>
                    <a
            href="#workloads"
            className="mt-8 inline-flex items-center rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            Analyse my AI costs →
          </a>
        </div>
      </section>

      {/* Workload form */}
      <section
        id="workloads"
        className="mx-auto max-w-7xl px-6 pb-12"
      >
        <div className="mb-8 rounded-2xl border border-indigo-100 bg-indigo-50 p-5 sm:p-6">
          <h2 className="font-semibold text-indigo-950">
            Start with your current AI workloads.
          </h2>
          <p className="mt-2 text-sm leading-6 text-indigo-800">
            Add the models your team uses and describe how they&apos;re used.
            TokenTrim will estimate your current spending, evaluate cost-saving
            opportunities and compare suitable alternatives.
          </p>
        </div>

        <WorkloadForm onWorkloadsChange={setWorkloads} />
      </section>

      {/* Results dashboard */}
      <section
        id="results"
        className="mx-auto max-w-7xl px-6 pb-20"
      >
        <ResultsDashboard workloads={workloads} />
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-7 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-semibold text-slate-700">TokenTrim</p>
          <p>Make every token count.</p>
        </div>
      </footer>
    </main>
  );
}
