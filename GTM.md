# Go-to-market plan

## Exact target user

The first target is a staff or senior backend engineer, platform engineer, or technical founder at a seed-to-Series-A SaaS company with 10–60 engineers and an LLM feature already in production. They own the model integration or cloud bill, can change routing, and have a monthly LLM bill large enough to notice but no dedicated inference-cost analyst. “AI startups” is too broad: this tool is for a team that has a real request mix, at least one expensive default model, and permission to run a quick evaluation before changing production traffic.

## Trigger and intent

The trigger is a bill alert or finance review showing that LLM spend rose materially after a feature launch, a new customer cohort, or an increase in prompt context. The engineer searches for “LLM API cost calculator,” “reduce OpenAI API cost,” “Claude prompt caching cost,” or “LLM model routing cost.” They want a fast estimate they can share with a founder or finance partner, not a generic model comparison chart. They are likely to distrust a sales page that asks for an email before showing a number, so the report appears before lead capture and lists each assumption and provider source.

## Where to reach them

I would focus on one user acquisition channel for the first month: helpful organic posts in Hacker News discussions and relevant engineering subreddits/communities, supported by a small set of X posts that link back to the same analysis. The one repeatable distribution channel Meterline could use is educational content: publish practical breakdowns of caching, batch eligibility, and workload-specific model changes, then link the free calculator from the article. Avoid posting generic “save 80%” claims; show an input workload, the actual math, and a note about evals.

## First 100 users in 30 days, with no paid spend

Days 1–3: ask three engineers or founders who pay for LLM APIs to walk through their last bill and watch them try the tool. Fix confusing inputs before promotion. Days 4–7: publish a short launch post with a worked example and the deployed URL; share it in one relevant Hacker News or builder community thread only where the contribution answers the thread. Week 2: post two short breakdowns using public provider prices, each linking to a shareable example report and explicitly labeling assumptions. Week 3: offer the calculator to five engineering newsletters or open-source maintainers whose readers discuss production LLMs; request a link only if they find it useful. Week 4: publish what changed after the first 50 real users and invite people to compare the public assumptions. Track source tags and ask each user “what were you trying to decide?” after results, not before.

The goal of 100 users is a test target, not a forecast: about 25 qualified visits per week from community posts and direct referrals, with a 25–35% start rate and enough follow-through to produce roughly 100 completed reports by day 30. Do not count bots or repeated self-tests. A strong week one is 30 completed workloads, 10 reports shared, five emails voluntarily captured, and at least three notes from actual users about a decision they made. If visits start but reports do not complete, fix the workload form before increasing distribution.
