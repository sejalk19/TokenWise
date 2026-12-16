import { ImageResponse } from "next/og";
import { findReport } from "@/lib/server/db";

export const alt = "TokenWise estimated LLM savings report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let savings = 0;
  try {
    if (/^[0-9a-f-]{36}[0-9a-f]{32}$/i.test(id)) {
      const report = await findReport(id);
      savings = Math.round((report?.result as { monthlySavings?: number } | null)?.monthlySavings ?? 0);
    }
  } catch { /* render a neutral card if report storage is temporarily unavailable */ }
  return new ImageResponse(<div style={{ width: "100%", height: "100%", background: "#eff4ee", display: "flex", padding: 72, flexDirection: "column", justifyContent: "space-between", color: "#183b2d", fontFamily: "Arial" }}><div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 30, fontWeight: 700 }}><div style={{ width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", background: "#183b2d", color: "#d5e98e", borderRadius: 12 }}>T</div>tokenwise.</div><div style={{ display: "flex", flexDirection: "column" }}><div style={{ fontSize: 23, letterSpacing: 5, color: "#648071" }}>LLM COST REPORT</div><div style={{ marginTop: 15, fontSize: 70, fontWeight: 700 }}>Potential savings</div><div style={{ marginTop: 0, fontSize: 82, fontWeight: 700, color: "#397450" }}>${savings.toLocaleString("en-US")} / month</div></div><div style={{ fontSize: 24, color: "#74817b" }}>Clear math for your LLM spend.</div></div>, size);
}
