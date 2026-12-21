
import { ImageResponse } from "next/og";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { validateWorkloadLines } from "@/lib/intake-validation";
import { analyzeWorkload } from "@/lib/engine";


export const alt = "TokenTrim LLM cost optimization report";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const { data } = await supabaseAdmin
    .from("reports")
    .select("workloads")
    .eq("slug", slug)
    .single();

  let savings = 0;

  if (data) {
    const validation = validateWorkloadLines(data.workloads);

    if (validation.success && validation.data) {
      savings = analyzeWorkload(validation.data).savingsMonthly;
    }
  }

  const formattedSavings = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(savings);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#0f172a",
          color: "white",
          fontFamily: "Arial",
        }}
      >
        <div
          style={{
            fontSize: 30,
            color: "#a5b4fc",
            fontWeight: 700,
          }}
        >
          TOKENTRIM
        </div>

        <div
          style={{
            fontSize: 58,
            fontWeight: 700,
            marginTop: 35,
          }}
        >
          Your LLM cost optimization report
        </div>

        <div
          style={{
            fontSize: 28,
            color: "#cbd5e1",
            marginTop: 35,
          }}
        >
          Potential monthly savings
        </div>

        <div
          style={{
            fontSize: 90,
            fontWeight: 800,
            color: "#34d399",
            marginTop: 10,
          }}
        >
          {formattedSavings}
        </div>

        <div
          style={{
            fontSize: 22,
            color: "#94a3b8",
            marginTop: 35,
          }}
        >
          Optimize your AI infrastructure spend with TokenTrim.
        </div>
      </div>
    ),
    size,
  );
}
