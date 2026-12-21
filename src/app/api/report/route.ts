import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { validateWorkloadLines } from "@/lib/intake-validation";


export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    if (
      typeof body !== "object" ||
      body === null ||
      !("workloads" in body)
    ) {
      return NextResponse.json(
        { error: "Please provide valid workload data." },
        { status: 400 },
      );
    }

    const validation = validateWorkloadLines(body.workloads);

    if (!validation.success || !validation.data) {
      return NextResponse.json(
        { error: "Invalid workload data.", details: validation.errors },
        { status: 400 },
      );
    }

    const slug = randomUUID();

    const { error } = await supabaseAdmin
      .from("reports")
      .insert({
        slug,
        workloads: validation.data,
      });

    if (error) {
      console.error("Report save failed:", error);
      return NextResponse.json(
        { error: "Could not save your report. Please try again." },
        { status: 500 },
      );
    }

    return NextResponse.json({ slug }, { status: 201 });
  } catch (error) {
    console.error("Report API error:", error);

    return NextResponse.json(
      { error: "Something went wrong while saving your report." },
      { status: 500 },
    );
  }
}