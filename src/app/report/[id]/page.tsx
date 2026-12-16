import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findReport } from "@/lib/server/db";

const number = new Intl.NumberFormat("en-US");

type Props = { params: Promise<{ id: string }> };

async function load(id: string) {
  if (!/^[0-9a-f-]{36}[0-9a-f]{32}$/i.test(id)) return null;
  try { return await findReport(id); } catch { return null; }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const report = await load(id);
  if (!report) return { title: "Report not found" };
  const result = report.result as { monthlySavings?: number };
  const savings = Math.round(result.monthlySavings ?? 0).toLocaleString("en-US");
  const base = process.env.APP_BASE_URL ?? "https://tokenwise.example";
  return {
    title: `Potential LLM savings: $${savings}/month`,
    description: "A private-detail-free TokenWise cost report based on published token prices.",
    openGraph: { title: `Potential LLM savings: $${savings}/month`, description: "See the workload and cost assumptions behind this estimate.", images: [`${base}/report/${id}/opengraph-image`] },
    twitter: { card: "summary_large_image", title: `Potential LLM savings: $${savings}/month`, images: [`${base}/report/${id}/opengraph-image`] },
  };
}

export default async function ReportPage({ params }: Props) {
  const { id } = await params;
  const report = await load(id);
  if (!report) notFound();
  const result = report.result as { currentMonthly: number; optimizedMonthly: number; monthlySavings: number; annualSavings: number; message: string; lines: { lineId: string; currentModel: { name: string }; recommendedModel: { name: string; tier: string }; currentCost: number; optimizedCost: number; reason: string }[] };
  const workload = report.workload as { lines: { provider: string; modelId: string; requestsPerMonth: number; taskType: string }[] };
  const currency = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
  return <main className="public-report"><nav><Link href="/" className="brand"><span className="brand-mark">T</span>tokenwise<span className="brand-dot">.</span></Link><span>PUBLIC COST REPORT</span></nav><header><div className="eyebrow">LLM WORKLOAD ANALYSIS</div><h1>Potential savings of <em>{currency(result.monthlySavings)}/mo</em></h1><p>This report shows model and volume assumptions. Personal and company details are not included.</p></header><div className="public-metrics"><div><small>CURRENT MONTHLY</small><b>{currency(result.currentMonthly)}</b></div><div><small>OPTIMIZED MONTHLY (INCLUDES HYPOTHETICAL 20% METERLINE DISCOUNT)</small><b>{currency(result.optimizedMonthly)}</b></div><div><small>ANNUAL SAVINGS</small><b>{currency(result.annualSavings)}</b></div></div><section className="public-panel"><h2>Workload lines</h2>{workload.lines.map((line,index)=><div className="public-workload" key={index}><b>{line.provider} · {line.modelId}</b><span>{line.taskType.replaceAll("_"," ")} · {number.format(line.requestsPerMonth)} requests/mo</span></div>)}</section><section className="public-panel"><h2>Model recommendations</h2>{result.lines.map((line,index)=><div className="public-recommendation" key={index}><div><small>{line.currentModel.name} → {line.recommendedModel.name} · {line.recommendedModel.tier} tier</small><p>{line.reason}</p></div><b>{currency(line.currentCost-line.optimizedCost)}/mo</b></div>)}</section><p className="public-disclaimer">{result.message}<br/>The total potential savings include an assumed, unverified 20% Meterline discount; it is not guaranteed. Published list-price estimates can change. Verify provider prices and test model quality before switching.</p><Link href="/" className="button button-primary">Analyze your workload <span>→</span></Link></main>;
}
