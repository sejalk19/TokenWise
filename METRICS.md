# Metrics

## North Star

The North Star is **qualified reports shared or saved per month**. A qualified report has a complete workload shape and enough usage to make its comparison useful; “shared or saved” signals that a person wants another stakeholder to see it or wants to revisit it. This fits a lead-generation product used occasionally for a cost review better than daily active users. The definition should be tightened after actual interviews reveal what makes a workload commercially relevant.

## Input metrics

1. **Workload completion rate:** visitors who submit a valid workload divided by visitors who start the form. This catches confusing fields and overly long forms.
2. **Recommendation review rate:** users who inspect the per-line recommendation section divided by users who receive results. This tests whether the result is useful, not merely computable.
3. **Save/share intent rate:** reports that receive a user-initiated share-link copy or optional email submission divided by reports generated. This indicates that the result is worth circulating.

## First instrumentation

Instrument anonymous, aggregate events: page viewed, form started, line added/removed, AI intake attempted/succeeded/failed, calculation completed, report shared, lead submitted, and email delivery outcome. Do not log raw workload descriptions, model prompts, email addresses, or company names in analytics. Keep a short retention period and document the analytics provider before adding one. Capture provider/model IDs and cost bands only if a clear product question requires them; avoid storing detailed workload traces by default.

## Direction-changing number

After 100 completed reports and at least five real buyer conversations, if fewer than 5% of reports are saved/shared and users cannot name a decision the report helped them make, reconsider whether the report itself is compelling. If completion is low but users who finish do share, simplify input and improve token estimation. If high-savings reports generate interest but no qualified Meterline calls, revise targeting and qualification rather than inflating savings. These thresholds are hypotheses for the first experiment, not observed baselines.
