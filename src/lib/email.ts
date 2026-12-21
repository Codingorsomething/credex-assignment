import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendReportEmail(
  email: string,
  reportUrl: string,
) {
  const from = process.env.RESEND_FROM_EMAIL;

  if (!from) {
    throw new Error("Email sender is not configured.");
  }

  return resend.emails.send({
    from,
    to: email,
    subject: "Your TokenTrim optimization report",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px;">
        <h1 style="color: #4f46e5;">Your TokenTrim report is ready!</h1>
        <p>Thanks for exploring ways to optimize your LLM infrastructure spending.</p>
        <p>Your personalized optimization report is available here:</p>
        <a href="${reportUrl}" style="display: inline-block; background: #4f46e5; color: white; padding: 12px 20px; border-radius: 8px; text-decoration: none;">
          View your report
        </a>
        <p style="margin-top: 24px; color: #64748b; font-size: 13px;">
          Estimates are based on listed pricing and modeled optimization assumptions. Actual savings may vary.
        </p>
      </div>
    `,
  });
}