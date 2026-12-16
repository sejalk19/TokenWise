import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { intakeOutputSchema, providers, taskTypes, qualityRequirements } from "@/lib/workload";
import { models } from "@/lib/catalog";
import { serverEnv } from "@/lib/server/env";
import { allowGeminiSpend, allowRequest, readJson } from "@/lib/server/limits";

export const runtime = "nodejs";

const geminiResponseSchema = {
  type: "object",
  properties: {
    lines: {
      type: "array",
      minItems: 1,
      maxItems: 8,
      items: {
        type: "object",
        properties: {
          provider: { type: "string", enum: [...providers] },
          modelId: { type: "string", enum: models.map((model) => model.id) },
          requestsPerMonth: { type: "integer", minimum: 1, maximum: 1_000_000_000 },
          inputTokens: { type: "integer", minimum: 1, maximum: 2_000_000 },
          outputTokens: { type: "integer", minimum: 1, maximum: 1_000_000 },
          taskType: { type: "string", enum: [...taskTypes] },
          qualityRequirement: { type: "string", enum: [...qualityRequirements] },
          repeatedPrefixShare: { type: "number", minimum: 0, maximum: 1 },
          batchableShare: { type: "number", minimum: 0, maximum: 1 },
          inferredFields: { type: "array", items: { type: "string" }, maxItems: 10 },
        },
        required: ["inferredFields"],
      },
    },
  },
  required: ["lines"],
};

export async function POST(request: Request) {
  if (!(await allowRequest(request, "intake", 5))) return NextResponse.json({ error: "Intake rate limit reached. Use the manual form or try again shortly." }, { status: 429 });
  if (!serverEnv.GEMINI_API_KEY) return NextResponse.json({ error: "Gemini is not configured. Continue with the manual form." }, { status: 503 });
  try {
    const body = await readJson(request) as { description?: unknown };
    if (typeof body.description !== "string" || body.description.trim().length < 10 || body.description.length > 1600) {
      return NextResponse.json({ error: "Describe the workload in 10–1,600 characters." }, { status: 400 });
    }
    if (!(await allowGeminiSpend())) return NextResponse.json({ error: "Today's Gemini budget is reserved. Please use the manual form." }, { status: 429 });
    const ai = new GoogleGenAI({ apiKey: serverEnv.GEMINI_API_KEY });
    let response;
    try {
      response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: `Extract workload estimates from this description. Return JSON only. Do not create more than 5 lines. Mark every guessed/defaulted field in inferredFields. Allowed providers: ${providers.join(", ")}. Supported models: ${models.map((m) => `${m.provider}:${m.id}`).join(", ")}. Allowed taskType values: ${taskTypes.join(", ")}. Allowed qualityRequirement values: ${qualityRequirements.join(", ")}. Shares are decimals from 0 to 1. If counts are absent, estimate conservatively and mark inferred. Description: ${body.description}`,
        config: { responseMimeType: "application/json", responseJsonSchema: geminiResponseSchema, maxOutputTokens: 512, httpOptions: { timeout: 15_000, retryOptions: { attempts: 1 } } },
      });
    } catch (error) {
      const providerStatus = typeof error === "object" && error !== null && "status" in error ? Number(error.status) : 0;
      const status = providerStatus === 429 || providerStatus >= 500 ? 503 : 502;
      console.warn("Gemini request failed", { status: providerStatus });
      return NextResponse.json({ error: "Gemini is temporarily unavailable. Continue with the manual form." }, { status });
    }
    let parsedJson: unknown;
    try { parsedJson = JSON.parse(response.text ?? ""); }
    catch {
      console.warn("Gemini returned invalid JSON.");
      return NextResponse.json({ error: "Gemini returned an invalid draft. Continue with the manual form." }, { status: 502 });
    }
    const validatedOutput = intakeOutputSchema.safeParse(parsedJson);
    if (!validatedOutput.success) {
      console.warn("Gemini output did not match the intake schema.", validatedOutput.error.issues.map(({ path, code }) => ({ path, code })));
      return NextResponse.json({ error: "Gemini returned an invalid draft. Continue with the manual form." }, { status: 502 });
    }
    const output = validatedOutput.data;
    const lines = output.lines.map((line, index) => {
      const provider = line.provider ?? "OpenAI";
      const modelId = line.modelId && models.some((model) => model.id === line.modelId && model.provider === provider)
        ? line.modelId : (models.find((model) => model.provider === provider)?.id ?? "gpt-5.5");
      const inferredFields = new Set(line.inferredFields);
      for (const field of ["provider", "modelId", "requestsPerMonth", "inputTokens", "outputTokens", "taskType", "qualityRequirement", "repeatedPrefixShare", "batchableShare"] as const) {
        if (line[field] === undefined) inferredFields.add(field);
      }
      return {
        id: `intake-${index}-${crypto.randomUUID()}`, provider, modelId,
        requestsPerMonth: line.requestsPerMonth ?? 100_000,
        inputTokens: line.inputTokens ?? 2000, outputTokens: line.outputTokens ?? 500,
        taskType: line.taskType ?? "chat", qualityRequirement: line.qualityRequirement ?? "good_enough",
        repeatedPrefixShare: line.repeatedPrefixShare ?? 0.2, batchableShare: line.batchableShare ?? 0,
        inferredFields: [...inferredFields],
      };
    });
    return NextResponse.json({ lines });
  } catch (error) {
    console.error("Gemini intake processing failed.", error instanceof Error ? error.name : "unknown error");
    return NextResponse.json({ error: "Gemini could not return a valid workload. Continue with the manual form." }, { status: 502 });
  }
}
