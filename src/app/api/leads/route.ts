import { NextResponse } from "next/server";
import { Resend } from "resend";
import { leadSchema } from "@/lib/workload";
import { allowRequest, readJson } from "@/lib/server/limits";
import { supabase } from "@/lib/server/db";
import { serverEnv } from "@/lib/server/env";

export async function POST(request: Request) {
  if (!(await allowRequest(request, "lead", 3))) return NextResponse.json({ error: "Please try again later." }, { status: 429 });
  try {
    const lead = leadSchema.parse(await readJson(request));
    if (!supabase) return NextResponse.json({ error: "Lead storage is not configured yet. Your report is still available." }, { status: 503 });
    const { error } = await supabase.from("leads").insert({ report_public_id: lead.reportId ?? null, email: lead.email, company_name: lead.companyName, role: lead.role, spend_band: lead.spendBand, request_call: lead.requestCall ?? false, price_alert: lead.priceAlert ?? false });
    if (error) throw new Error("Lead storage is unavailable.");
    let emailed = false;
    if (serverEnv.RESEND_API_KEY && serverEnv.RESEND_FROM_EMAIL) {
      const resend = new Resend(serverEnv.RESEND_API_KEY);
      const link = lead.reportId && serverEnv.APP_BASE_URL ? `${serverEnv.APP_BASE_URL}/report/${lead.reportId}` : serverEnv.APP_BASE_URL;
      try {
        const { error: emailError } = await resend.emails.send({ from: serverEnv.RESEND_FROM_EMAIL, to: lead.email, subject: "Your TokenWise LLM cost report", html: `<p>Your TokenWise report is ready.</p>${link ? `<p><a href="${link}">Open your report</a></p>` : ""}` });
        emailed = !emailError;
      } catch { emailed = false; }
    }
    return NextResponse.json({ success: true, emailed, message: emailed ? "Report email sent." : "Lead saved, but email delivery is not configured or failed." });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Please check your details." }, { status: 400 });
  }
}
