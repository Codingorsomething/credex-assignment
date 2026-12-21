
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

const MAX_EMAIL_LENGTH = 254;
const MAX_TEXT_LENGTH = 100;
const MAX_REQUESTS_PER_HOUR = 5;
const MAX_REQUESTS_PER_DAY = 100;

async function checkLeadLimits(ip: string): Promise<boolean> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    throw new Error("Rate limiting is not configured.");
  }

  const hour = Math.floor(Date.now() / 3_600_000);
  const date = new Date().toISOString().slice(0, 10);

  const script = `
    local hourly = tonumber(redis.call("GET", KEYS[1]) or "0")
    local daily = tonumber(redis.call("GET", KEYS[2]) or "0")

    if hourly >= tonumber(ARGV[1]) or daily >= tonumber(ARGV[2]) then
      return 0
    end

    hourly = redis.call("INCR", KEYS[1])
    if hourly == 1 then
      redis.call("EXPIRE", KEYS[1], 3600)
    end

    daily = redis.call("INCR", KEYS[2])
    if daily == 1 then
      redis.call("EXPIRE", KEYS[2], 86400)
    end

    return 1
  `;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      "EVAL",
      script,
      "2",
      `tokenTrim:lead:hourly:${ip}:${hour}`,
      `tokenTrim:lead:daily:${date}`,
      String(MAX_REQUESTS_PER_HOUR),
      String(MAX_REQUESTS_PER_DAY),
    ]),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Rate-limit service unavailable.");
  }

  const result = (await response.json()) as { result?: number };
  return result.result === 1;
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    if (typeof body !== "object" || body === null) {
      return NextResponse.json(
        { error: "Invalid submission." },
        { status: 400 },
      );
    }

    const input = body as Record<string, unknown>;

    const {
  email,
  company,
  role,
  spendBand,
  reportSlug,
  priceAlertOptIn,
} = input;

    if (
      typeof email !== "string" ||
      email.length > MAX_EMAIL_LENGTH ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 },
      );
    }

    for (const value of [company, role, spendBand]) {
      if (
        value !== undefined &&
        value !== null &&
        (typeof value !== "string" || value.length > MAX_TEXT_LENGTH)
      ) {
        return NextResponse.json(
          { error: "One or more fields are invalid or too long." },
          { status: 400 },
        );
      }
    }
if (
  priceAlertOptIn !== undefined &&
  typeof priceAlertOptIn !== "boolean"
) {
  return NextResponse.json(
    { error: "Invalid price alert preference." },
    { status: 400 },
  );
}

    if (
      typeof reportSlug !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(reportSlug)
    ) {
      return NextResponse.json(
        { error: "A valid report is required." },
        { status: 400 },
      );
    }

    const forwardedFor = request.headers.get("x-forwarded-for");
    const ip =
      forwardedFor?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";

    const allowed = await checkLeadLimits(ip);

    if (!allowed) {
      return NextResponse.json(
        { error: "Submission limit reached. Please try again later." },
        { status: 429 },
      );
    }

    const { error } = await supabaseAdmin.from("leads").insert({
      report_slug: reportSlug,
      email: email.trim().toLowerCase(),
      company: typeof company === "string" ? company.trim() || null : null,
      role: typeof role === "string" ? role.trim() || null : null,
      spend_band:
        typeof spendBand === "string" ? spendBand.trim() || null : null,
        price_alert_opt_in: priceAlertOptIn === true,
    });

    if (error) {
      console.error("Lead save failed:", error);

      return NextResponse.json(
        { error: "Could not save your details. Please try again." },
        { status: 500 },
      );
    }

    const reportUrl = `${
  process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin
}/r/${reportSlug}`;

let emailSent = false;

try {
  const { sendReportEmail } = await import("@/lib/email");
  const result = await sendReportEmail(email.trim().toLowerCase(), reportUrl);

  if (result.error) {
    console.error("Report email failed:", result.error);
  } else {
    emailSent = true;
  }
} catch (error) {
  console.error("Report email failed:", error);
}

return NextResponse.json(
  {
    message: "Lead submitted successfully.",
    emailSent,
  },
  { status: 201 },
);
  } catch (error) {
    console.error("Lead API error:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
