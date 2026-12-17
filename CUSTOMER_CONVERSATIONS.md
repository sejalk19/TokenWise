# TokenWise – Customer Conversations

**Product:** TokenWise – helps teams understand where LLM spend is going and find savings through model choice, prompt caching, and batch processing.

---

### 1. Interviewee 1

Founding engineer at a seed-stage B2B SaaS company in Bengaluru (customer-support automation).  
Monthly LLM spend roughly ₹2,00,000. Call lasted about 12 minutes.

**What they said:**
- "The provider invoice tells me what we spent, but it doesn't tell me which part of the product is responsible for it."
- "We send almost the same system prompt with every support ticket. I know prompt caching could help, but I haven't had time to work out whether the savings justify changing it."
- "I would not connect a tool to our production API key just to get a cost estimate. Customer conversations pass through that account."
- "I need something I can show my co-founder without having to explain token pricing for twenty minutes."

**Surprise:** They thought input tokens were the main cost. In this case, the generated summaries (long explanations + structured JSON) meant output tokens were actually the bigger share. They also reuse a lot of the system prompt, so caching looks worth checking.

**What we changed in the product because of this:**
- Broke out input vs output token costs in the main view.
- Started showing how much spend is tied to repeated prompt prefixes.
- Made caching estimates based on the user's actual workload instead of a generic %.
- Made API-key and data-handling requirements clear before anyone starts an analysis.
- Showed spend in INR and made the exchange rate + pricing date visible when the provider prices are in another currency.

---

### 2. Interviewee 2

Senior software engineer at a mid-sized product company in Mumbai (internal tools + some customer-facing features).  
Monthly LLM spend for the team is around ₹14,00,000, but they personally use AI quite sparingly. Call lasted about 14 minutes.

**Quotes:**
- "Most of the heavy LLM usage is from other teams. I only reach for it when I'm stuck or need to draft something quickly. I still prefer writing and debugging myself."
- "Finance keeps asking why the bill is high. The people generating most of the tokens are not the ones who have to answer those questions."
- "I'm not going to push a cheaper model into production just because a tool says it saves money. If the output quality drops even a bit, the team that uses it will complain and I'll have to fix it."
- "What would actually help is a clear breakdown of who is spending what, so we can have a proper conversation instead of guessing."

**Surprise:** Even though the overall company spend is high, a big part of the opportunity sits with teams that treat AI as a default rather than a selective tool. Their own usage is low and deliberate, so the usual "switch to a cheaper model" pitch doesn't land. They care more about visibility and ownership of spend than aggressive optimisation.

**What we changed:**
- Made it easier to attribute spend to teams or workflows instead of just showing a total.
- Kept model recommendations framed as things to evaluate, not automatic switches.
- Highlighted cases where the biggest lever is simply making the high-usage teams aware of their own costs.
- Added a simple one-page summary that can be shared with finance or other teams without needing deep token knowledge.

---

### Quick Interview Guide (10–15 min)

For talking to developers and engineering leads in India who pay for or manage LLM usage:

1. **Context (1 min)** – What are you building and where do the LLM calls sit in the product?
2. **Spend (2 min)** – Rough monthly bill in INR