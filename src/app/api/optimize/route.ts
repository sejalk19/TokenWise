import { NextResponse } from "next/server";
import { optimizeWorkload } from "@/lib/cost-engine";
import { workloadSchema } from "@/lib/workload";
import { models } from "@/lib/catalog";
import { allowRequest, readJson } from "@/lib/server/limits";
import { insertReport } from "@/lib/server/db";

export async function POST(request: Request) {
  if (!(await allowRequest(request, "optimize", 30))) return NextResponse.json({ error: "Please wait a minute before calculating again." }, { status: 429 });
  try {
    const input = workloadSchema.parse(await readJson(request));
    if (input.lines.some((line) => !models.some((model) => model.id === line.modelId && model.provider === line.provider))) {
      return NextResponse.json({ error: "Choose a model from the supported catalog." }, { status: 400 });
    }
    const result = optimizeWorkload(input.lines);
    let reportId: string | null = null;
    try { reportId = await insertReport(input, result); } catch { /* calculation remains available when persistence is misconfigured */ }
    return NextResponse.json({ result, reportId });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid workload." }, { status: 400 });
  }
}
