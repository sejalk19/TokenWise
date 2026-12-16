"use client";

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowDownRight, ArrowRight, BadgeCheck, Check, ChevronDown, CircleHelp, Clock3, Copy, Database, FileText, Gauge, Layers3, LoaderCircle, LockKeyhole, Plus, Sparkles, Trash2, TrendingDown, Zap } from "lucide-react";
import { defaultLine, getModel, models, providerModels } from "@/lib/catalog";
import { workloadSchema, providers, taskTypes, type WorkloadLine } from "@/lib/workload";
import type { optimizeWorkload } from "@/lib/cost-engine";

type Result = ReturnType<typeof optimizeWorkload>;
const money = (amount: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: amount < 10 ? 2 : 0 }).format(amount);
const number = new Intl.NumberFormat("en-US");
const labels: Record<string, string> = { chat: "Chat assistant", classification_extraction: "Classification / extraction", summarisation: "Summarisation", code_generation: "Code generation", rag_qa: "RAG / Q&A", agentic: "Agentic / multi-step" };

export default function Home() {
  const [lines, setLines] = useState<WorkloadLine[]>([{ ...defaultLine(), id: "line-1" }]);
  const [hydrated, setHydrated] = useState(false);
  const [description, setDescription] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [leadError, setLeadError] = useState("");
  const [busy, setBusy] = useState<"intake" | "calculate" | null>(null);
  const [leadBusy, setLeadBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [reportId, setReportId] = useState<string | null>(null);
  const [leadEmail, setLeadEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [requestCall, setRequestCall] = useState(false);
  const [priceAlert, setPriceAlert] = useState(false);
  const [leadSent, setLeadSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showPricing, setShowPricing] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem("tokenwise-workload-v1");
        if (saved) {
          const parsed = workloadSchema.safeParse(JSON.parse(saved));
          if (parsed.success) setLines(parsed.data.lines);
        }
      } catch { /* keep the fresh form if storage is blocked */ }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (hydrated) { try { localStorage.setItem("tokenwise-workload-v1", JSON.stringify({ lines })); } catch { /* persistence is a convenience, not a blocker */ } }
  }, [lines, hydrated]);

  const totalRequests = useMemo(() => lines.reduce((sum, line) => sum + line.requestsPerMonth, 0), [lines]);
  const invalidateReport = () => { setResult(null); setReportId(null); setLeadSent(false); setNotice(""); setError(""); };
  const updateLine = (id: string, patch: Partial<WorkloadLine>) => {
    invalidateReport();
    setLines((old) => old.map((line) => line.id === id ? { ...line, ...patch } : line));
  };

  async function intake() {
    setError(""); setNotice(""); setBusy("intake");
    try {
      const response = await fetch("/api/intake", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ description }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Intake failed.");
      const parsed = workloadSchema.safeParse({ lines: data.lines });
      if (!parsed.success) throw new Error("Extracted workload could not be validated. Use the manual form.");
      setLines(parsed.data.lines); invalidateReport();
      setNotice("Draft extracted. Review highlighted estimates and edit them before calculating.");
    } catch (e) { setError(e instanceof Error ? e.message : "Intake unavailable. Continue manually."); }
    finally { setBusy(null); }
  }

  async function calculate() {
    setError(""); setNotice(""); setBusy("calculate");
    const parsed = workloadSchema.safeParse({ lines });
    if (!parsed.success) { setBusy(null); setError(parsed.error.issues[0]?.message ?? "Check the workload fields."); return; }
    try {
      const response = await fetch("/api/optimize", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(parsed.data) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not calculate the report.");
      setResult(data.result); setReportId(data.reportId); setLeadSent(false);
      setTimeout(() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    } catch (e) { setError(e instanceof Error ? e.message : "Calculation failed."); }
    finally { setBusy(null); }
  }

  async function captureLead(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setLeadError(""); setLeadBusy(true);
    try {
      const response = await fetch("/api/leads", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: leadEmail, reportId: reportId ?? undefined, companyName: companyName || undefined, role: role || undefined, spendBand: spendBand || undefined, requestCall, priceAlert }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not save your email.");
      setLeadSent(true);
      setNotice(data.message ?? (data.emailed ? "Report link sent. Check your inbox." : "Your email is saved; report email delivery is unavailable."));
    } catch (e) { setLeadError(e instanceof Error ? e.message : "Could not save your email."); }
    finally { setLeadBusy(false); }
  }

  async function share() {
    if (!reportId) return;
    const link = `${window.location.origin}/report/${reportId}`;
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    catch { window.prompt("Copy this report link", link); }
  }

  return <main className="min-h-screen bg-[#f5f6f4] text-[#172522]">
    <header className="topbar"><a href="#top" className="brand"><span className="brand-mark"><Gauge size={18}/></span>tokenwise<span className="brand-dot">.</span></a><nav><a href="#how">How it works</a><a href="#pricing">Pricing sources</a><span className="trust-pill"><LockKeyhole size={13}/> No login required</span></nav><a className="nav-cta" href="#workload">Analyze my stack <ArrowRight size={15}/></a></header>
    <section className="hero" id="top"><div className="hero-copy"><div className="eyebrow"><span className="live-dot"/> THE LLM SPEND CHECKUP</div><h1>Make your LLM bill<br/><em>make more sense.</em></h1><p>Find where your AI spend goes, what you can safely optimize, and what each change is worth. Built for teams that want the math before the pitch.</p><div className="hero-actions"><a href="#workload" className="button button-primary">Analyze your workload <ArrowRight size={16}/></a><span><LockKeyhole size={14}/> Your data stays yours</span></div><div className="hero-proof"><span><Check size={14}/> Transparent calculations</span><span><Check size={14}/> No API key needed</span><span><Check size={14}/> Results in seconds</span></div></div>
      <div className="hero-card"><div className="hero-card-top"><span className="signal"><span/> COST SNAPSHOT</span><span className="card-period">EST. MONTHLY</span></div><div className="hero-spend"><span>$8,420</span><span className="savings-chip"><TrendingDown size={13}/> 37% opportunity</span></div><div className="hero-bars"><div><span style={{height:"82%"}}/><small>Now</small></div><div><span style={{height:"53%"}}/><small>Model mix</small></div><div><span style={{height:"39%"}}/><small>With levers</small></div><div><span style={{height:"31%"}}/><small>Committed</small></div></div><div className="hero-card-foot"><span>Model mix</span><b>$1,920/mo</b><span>·</span><span>Caching</span><b>$640/mo</b></div><div className="hero-note"><Sparkles size={14}/> Illustrative example, not a guaranteed result</div></div>
    </section>

    <section className="workspace" id="workload"><div className="workspace-heading"><div><div className="eyebrow">START WITH YOUR STACK</div><h2>Tell us what you’re running.</h2><p>Enter a workload manually or describe it in plain English. Your numbers stay editable.</p></div><div className="secure-note"><LockKeyhole size={16}/><span><b>Private by default</b><small>No login. Email only after results.</small></span></div></div>
      <div className="intake-card"><div className="intake-icon"><Sparkles size={18}/></div><div className="intake-content"><div className="intake-title">Describe it in your own words <span>AI ASSISTED</span></div><p>Give us the rough picture. Gemini will draft fields for you to review.</p><textarea aria-label="Describe your workload" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1600} placeholder="We run a support bot on a frontier model, about 40k chats a month with a long system prompt, plus a nightly job that tags 200k tickets…"/><div className="intake-bottom"><small>{description.length}/1,600 · Your description is sent to Google Gemini. Don’t include secrets or customer data.</small><button className="button button-dark" onClick={intake} disabled={busy !== null || description.trim().length < 10}>{busy === "intake" ? <><LoaderCircle className="spin" size={15}/> Reading workload…</> : <><Sparkles size={15}/> Extract workload</>}</button></div></div></div>
      <div className="manual-divider"><span/> OR ENTER THE DETAILS <span/></div>
      <div className="form-summary"><div><b>Your workload</b><span>{lines.length} {lines.length === 1 ? "line" : "lines"} · {number.format(totalRequests)} requests / month</span></div><span className="saved-badge"><Check size={13}/> {hydrated ? "Auto-saved" : "Loading"}</span></div>
      <div className="workload-list">{lines.map((line,index) => {
        const selectedModel = getModel(line.modelId);
        return <article className="line-card" key={line.id}><div className="line-card-head"><span className="line-number">{String(index+1).padStart(2,"0")}</span><div className="line-name"><b>{labels[line.taskType]}</b><small>{selectedModel.provider} · {selectedModel.name}</small></div>{line.inferredFields.length>0&&<span className="inferred-pill"><Sparkles size={12}/> Review estimates</span>}{lines.length>1&&<button className="icon-button delete-button" aria-label="Delete workload line" onClick={() => { invalidateReport(); setLines((old)=>old.filter((row)=>row.id!==line.id)); }}><Trash2 size={16}/></button>}</div>
          <div className="fields-grid"><Field label="Provider"><select value={line.provider} onChange={(e)=>{const provider=e.target.value as WorkloadLine["provider"]; updateLine(line.id,{provider,modelId:providerModels(provider)[0].id});}}>{providers.map((p)=><option key={p}>{p}</option>)}</select></Field><Field label="Current model"><select value={line.modelId} onChange={(e)=>updateLine(line.id,{modelId:e.target.value})}>{providerModels(line.provider).map((m)=><option key={m.id} value={m.id}>{m.name}</option>)}</select></Field><Field label="Requests / month" inferred={line.inferredFields.includes("requestsPerMonth")}><input type="number" min="1" max="1000000000" value={line.requestsPerMonth} onChange={(e)=>updateLine(line.id,{requestsPerMonth:Number(e.target.value)})}/></Field><Field label="Input tokens / request" inferred={line.inferredFields.includes("inputTokens")}><input type="number" min="1" max="2000000" value={line.inputTokens} onChange={(e)=>updateLine(line.id,{inputTokens:Number(e.target.value)})}/></Field><Field label="Output tokens / request" inferred={line.inferredFields.includes("outputTokens")}><input type="number" min="1" max="1000000" value={line.outputTokens} onChange={(e)=>updateLine(line.id,{outputTokens:Number(e.target.value)})}/></Field><Field label="Task type"><select value={line.taskType} onChange={(e)=>updateLine(line.id,{taskType:e.target.value as WorkloadLine["taskType"]})}>{taskTypes.map((task)=><option key={task} value={task}>{labels[task]}</option>)}</select></Field><Field label="Quality bar"><select value={line.qualityRequirement} onChange={(e)=>updateLine(line.id,{qualityRequirement:e.target.value as WorkloadLine["qualityRequirement"]})}><option value="frontier">Must stay frontier</option><option value="good_enough">Good enough is fine</option><option value="cheapest">Cheapest that works</option></select></Field><Field label="Repeated prompt prefix" hint="Used to estimate cache reads"><div className="range-control"><input type="range" min="0" max="100" value={line.repeatedPrefixShare*100} onChange={(e)=>updateLine(line.id,{repeatedPrefixShare:Number(e.target.value)/100})}/><b>{Math.round(line.repeatedPrefixShare*100)}%</b></div></Field><Field label="Can wait up to 24 hours" hint="Used to estimate batch pricing"><div className="range-control"><input type="range" min="0" max="100" value={line.batchableShare*100} onChange={(e)=>updateLine(line.id,{batchableShare:Number(e.target.value)/100})}/><b>{Math.round(line.batchableShare*100)}%</b></div></Field></div>
          {line.inferredFields.length>0&&<div className="inferred-detail"><Sparkles size={13}/> Inferred by AI: {line.inferredFields.map((f)=>f.replace(/([A-Z])/g," $1").toLowerCase()).join(", ")}. Edit any estimate above.</div>}
        </article>;
      })}</div>
      <div className="form-actions"><button className="add-line" onClick={()=>{ invalidateReport(); setLines((old)=>old.length<12?[...old,defaultLine()]:old); }} disabled={lines.length>=12}><Plus size={16}/> Add workload line <span>up to 12</span></button><div className="calculate-wrap"><span><Clock3 size={14}/> Usually under 5 seconds</span><button className="button button-primary calculate-button" onClick={calculate} disabled={busy!==null}>{busy==="calculate"?<><LoaderCircle className="spin" size={17}/> Calculating…</>:<>See my savings <ArrowRight size={16}/></>}</button></div></div>
      {notice&&<div className="notice success-notice" role="status" aria-live="polite"><Check size={15}/>{notice}</div>}{error&&<div className="notice error-notice" role="alert"><CircleHelp size={15}/>{error}</div>}
    </section>

    {result&&<section className="results-section" id="results"><div className="result-heading"><div><div className="eyebrow">YOUR COST BREAKDOWN</div><h2>A clearer picture of your AI spend.</h2><p>Based on published token prices and the assumptions in your workload.</p></div>{reportId?<button className="button button-outline" onClick={share}>{copied?<Check size={15}/>:<Copy size={15}/>} {copied?"Copied":"Copy share link"}</button>:<span className="share-disabled"><Database size={14}/> Configure Supabase to publish a shareable report</span>}</div>
      <div className="metric-grid"><Metric label="Current monthly spend" value={money(result.currentMonthly)} note="At your current model mix" icon={<Layers3 size={16}/>}/><Metric label="Optimized monthly" value={money(result.optimizedMonthly)} note="Includes a hypothetical, unverified 20% Meterline discount" icon={<Zap size={16}/>}/><Metric label="Potential monthly savings" value={money(result.monthlySavings)} note="Estimate includes the hypothetical discount" highlight icon={<ArrowDownRight size={17}/>}/><Metric label="Potential annual savings" value={money(result.annualSavings)} note="12× the estimated monthly difference" icon={<TrendingDown size={16}/>}/></div>
      <div className="result-message"><span><Sparkles size={17}/></span><p>{result.message}<small> Savings depend on actual cache hit rates, provider eligibility, quality and operational constraints.</small></p>{result.monthlySavings>1000?<button className="result-cta" onClick={()=>{setRequestCall(true);document.getElementById("lead-capture")?.scrollIntoView({behavior:"smooth",block:"center"});}}>Request a Meterline call <ArrowRight size={13}/></button>:result.monthlySavings<50?<button className="result-cta" onClick={()=>{setPriceAlert(true);document.getElementById("lead-capture")?.scrollIntoView({behavior:"smooth",block:"center"});}}>Get price-drop alerts <ArrowRight size={13}/></button>:null}</div>
      <div className="chart-grid"><div className="panel lever-panel"><div className="panel-heading"><div><h3>Where savings come from</h3><p>Applied in sequence to avoid double-counting.</p></div><span className="panel-tag">MONTHLY</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={result.levers} margin={{top:10,right:10,left:0,bottom:10}}><CartesianGrid strokeDasharray="3 4" vertical={false} stroke="#e7ece8"/><XAxis dataKey="name" tick={{fontSize:11,fill:"#72817b"}} axisLine={false} tickLine={false} interval={0} angle={-12} textAnchor="end" height={48}/><YAxis tickFormatter={(v)=>`$${v>=1000?`${(v/1000).toFixed(0)}k`:v}`} tick={{fontSize:11,fill:"#72817b"}} axisLine={false} tickLine={false} width={48}/><Tooltip formatter={(value)=>money(Number(value))}/><Bar dataKey="amount" fill="#2f6b52" radius={[5,5,0,0]} maxBarSize={44}/></BarChart></ResponsiveContainer></div><ul className="sr-only" aria-label="Monthly estimated savings by optimization lever">{result.levers.map((lever)=><li key={lever.name}>{lever.name}: {money(lever.amount)} per month</li>)}</ul><div className="sequence-note"><span>1</span> Model downgrade <ArrowRight size={12}/><span>2</span> Cache <ArrowRight size={12}/><span>3</span> Batch <ArrowRight size={12}/><span>4</span> Routing only when quality-qualified <ArrowRight size={12}/><span>5</span> Hypothetical Meterline discount</div></div>
        <div className="panel mix-panel"><div className="panel-heading"><div><h3>Spend at a glance</h3><p>Current and optimized monthly cost.</p></div><span className="panel-tag">USD</span></div><div className="chart-wrap area-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={[{name:"Current",cost:result.currentMonthly},{name:"After model fit",cost:Math.max(result.currentMonthly-result.workloadSavingsBeforeMeterline,0)},{name:"Optimized",cost:result.optimizedMonthly}]} margin={{top:16,right:8,left:0,bottom:0}}><defs><linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#52906d" stopOpacity={0.25}/><stop offset="95%" stopColor="#52906d" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 4" vertical={false} stroke="#e7ece8"/><XAxis dataKey="name" tick={{fontSize:11,fill:"#72817b"}} axisLine={false} tickLine={false}/><YAxis tickFormatter={(v)=>`$${v>=1000?`${(v/1000).toFixed(0)}k`:v}`} tick={{fontSize:11,fill:"#72817b"}} axisLine={false} tickLine={false} width={48}/><Tooltip formatter={(value)=>money(Number(value))}/><Area type="monotone" dataKey="cost" stroke="#2f6b52" strokeWidth={2.5} fill="url(#spendFill)"/></AreaChart></ResponsiveContainer></div><div className="chart-legend"><span><i className="legend-dot green"/> Current estimate</span><span><i className="legend-dot mint"/> Optimized estimate</span></div></div></div>
      <div className="panel recommendations"><div className="panel-heading"><div><h3>Recommended for each workload</h3><p>Compare cost and tier before changing production traffic.</p></div><span className="panel-tag">{result.lines.length} LINES</span></div><div className="recommendation-list">{result.lines.map((row,index)=><article key={row.lineId} className="recommendation"><div className="recommendation-left"><span className="recommendation-index">{String(index+1).padStart(2,"0")}</span><div><div className="model-pair"><span>{row.currentModel.name}</span><ArrowRight size={14}/><b>{row.recommendedModel.name}</b></div><p>{row.reason}</p><div className="tag-row"><span className="quality-tag">{row.recommendedModel.tier} quality tier</span><span className="source-tag"><a href={row.recommendedModel.source} target="_blank" rel="noreferrer">Pricing source ↗</a></span></div></div></div><div className="recommendation-cost"><small>LINE SAVINGS</small><b>{money(row.monthlySavings)}<span>/mo</span></b></div><div className="options-table"><div className="options-header"><span>MODEL OPTIONS</span><span>TIER</span><span>EST. / MONTH</span></div>{row.options.map(({model,cost})=><div className="options-row" key={model.id}><span>{model.name}{model.id===row.recommendedModel.id&&<i>recommended</i>}</span><span>{model.tier}</span><b>{money(cost)}</b></div>)}</div></article>)}</div></div>
      <div className="lead-card" id="lead-capture"><div className="lead-text"><div className="eyebrow">KEEP THIS REPORT</div><h3>{requestCall?"Register interest in Meterline":priceAlert?"Save a price alert preference":"Want this in your inbox?"}</h3><p>{requestCall?"Your interest is recorded. A follow-up is not automatic unless a Meterline notification address is configured.":priceAlert?"Your preference is recorded, but automatic price monitoring and alerts are not active yet.":"Get the report link and a copy of these assumptions. No newsletter unless you ask for one."}</p></div>{leadSent?<div className="lead-success" role="status"><BadgeCheck size={21}/> Request saved<span>Thanks for checking your stack.</span></div>:<form onSubmit={captureLead} className="lead-form"><label htmlFor="lead-email">Work email</label><div><input id="lead-email" type="email" required maxLength={254} value={leadEmail} onChange={(e)=>setLeadEmail(e.target.value)} placeholder="you@company.com"/><button className="button button-dark" type="submit" disabled={leadBusy}>{leadBusy?<><LoaderCircle className="spin" size={15}/> Saving…</>:<>{requestCall?"Save interest":priceAlert?"Save preference":"Email my report"} <ArrowRight size={15}/></>}</button></div>{leadError&&<div className="notice error-notice" role="alert">{leadError}</div>}<div className="lead-optional"><input aria-label="Company name (optional)" maxLength={120} value={companyName} onChange={(e)=>setCompanyName(e.target.value)} placeholder="Company (optional)"/><input aria-label="Role (optional)" maxLength={100} value={role} onChange={(e)=>setRole(e.target.value)} placeholder="Role (optional)"/><select aria-label="Monthly LLM spend band (optional)" value={spendBand} onChange={(e)=>setSpendBand(e.target.value)}><option value="">Monthly spend (optional)</option><option value="under-500">Under $500</option><option value="500-2k">$500–$2k</option><option value="2k-10k">$2k–$10k</option><option value="10k-50k">$10k–$50k</option><option value="50k-plus">$50k+</option></select></div><small>Company details are optional. Your email stays private.</small></form>}</div>
      <p className="result-footnote"><LockKeyhole size={13}/> Public reports never include your email or company name. Price data checked December 16, 2026; providers may change pricing.</p>
    </section>}

    <section className="how-section" id="how"><div className="eyebrow">A BETTER WAY TO THINK ABOUT COST</div><h2>Clear math. Practical levers.<br/><em>No black box.</em></h2><div className="how-grid"><Step number="01" icon={<FileText size={19}/>} title="Map the workload" text="Capture request volume, token shape, task type, quality bar and which traffic can wait."/><Step number="02" icon={<Layers3 size={19}/>} title="Compare realistic options" text="See model alternatives that fit your stated quality bar, with linked list pricing."/><Step number="03" icon={<TrendingDown size={19}/>} title="See the levers" text="Model changes, caching and batch savings in sequence. We don't count routing savings separately; validate routes with task-specific evaluations."/></div></section>
    <section className="sources-section" id="pricing"><div className="sources-copy"><div className="eyebrow">TRACEABLE BY DESIGN</div><h2>Every number has a source.</h2><p>TokenWise uses a dated snapshot of public list pricing. Provider prices, cache rules and model availability change. Verify them before making a production decision.</p><button className="text-button" aria-expanded={showPricing} aria-controls="expanded-pricing-sources" onClick={()=>setShowPricing(!showPricing)}>{showPricing?"Hide sources":"View pricing sources"} <ChevronDown size={15}/></button></div><div className="source-cards"><Source name="OpenAI" href="https://developers.openai.com/api/docs/pricing/"/><Source name="Anthropic" href="https://platform.claude.com/docs/en/about-claude/pricing"/><Source name="Google Gemini" href="https://ai.google.dev/gemini-api/docs/pricing"/><Source name="Mistral" href="https://docs.mistral.ai/inference/pricing/"/><Source name="DeepSeek" href="https://api-docs.deepseek.com/quick_start/pricing/"/><Source name="Groq · open-weight" href="https://console.groq.com/docs/models"/></div>{showPricing&&<div className="sources-expanded" id="expanded-pricing-sources">{models.map(m=><a key={m.id} href={m.source} target="_blank" rel="noreferrer"><b>{m.name}</b><span>{money(m.input)} input · {money(m.output)} output / 1M tokens</span><small>Official pricing ↗</small></a>)}</div>}</section>
    <footer className="footer"><a href="#top" className="brand"><span className="brand-mark"><Gauge size={16}/></span>tokenwise<span className="brand-dot">.</span></a><span>Clearer LLM costs for builders.</span><span>Estimates are directional. Your evals are the source of truth.</span></footer>
  </main>;
}

function Field({label,children,hint,inferred}:{label:string;children:ReactNode;hint?:string;inferred?:boolean}) { return <label className={`field ${inferred?"field-inferred":""}`}><span>{label}{inferred&&<i> AI estimate</i>}</span>{children}{hint&&<small>{hint}</small>}</label>; }
function Metric({label,value,note,icon,highlight}:{label:string;value:string;note:string;icon:ReactNode;highlight?:boolean}) {return <div className={`metric-card ${highlight?"metric-highlight":""}`}><div className="metric-label">{icon}{label}</div><b>{value}</b><small>{note}</small></div>;}
function Step({number,icon,title,text}:{number:string;icon:ReactNode;title:string;text:string}) {return <article className="how-step"><span>{number}</span><div className="step-icon">{icon}</div><h3>{title}</h3><p>{text}</p></article>;}
function Source({name,href}:{name:string;href:string}) {return <a className="source-card" href={href} target="_blank" rel="noreferrer"><span><Database size={15}/></span><b>{name}</b><small>Official rates ↗</small></a>;}
