import { NextResponse } from "next/server";
import { findReport } from "@/lib/server/db";

export async function GET(_request: Request, context: RouteContext<"/api/reports/[id]">) {
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}[0-9a-f]{32}$/i.test(id)) return NextResponse.json({ error: "Report not found." }, { status: 404 });
  try {
    const report = await findReport(id);
    return report ? NextResponse.json({ report }) : NextResponse.json({ error: "Report not found. Check Supabase configuration." }, { status: 404 });
  } catch { return NextResponse.json({ error: "Report service unavailable." }, { status: 503 }); }
}
