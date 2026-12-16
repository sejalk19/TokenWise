# TokenWise — Product and Engineering Decisions

## 1. Manual entry remains available
**Decision:** Users can enter workload details manually even when AI-assisted intake is unavailable.  
**Reason:** An external AI provider outage should not block the primary cost-estimation workflow.

## 2. AI intake is an assistive draft
**Decision:** Gemini drafts structured workload fields; users can review and edit them.  
**Reason:** Natural-language extraction can be incomplete or uncertain. The user remains responsible for confirming workload assumptions.

## 3. Explicit locale formatting
**Decision:** Use an explicit `en-US` locale for affected number formatting.  
**Reason:** Server and browser defaults can differ, producing hydration mismatches.

## 4. Consistent model comparison assumptions
**Decision:** Apply consistent cache and batch assumptions to recommendations and alternatives.  
**Reason:** Inconsistent assumptions can make comparisons misleading.

## 5. Do not double-count routing savings
**Decision:** Do not report separate routing savings when the optimizer has already selected the cheapest eligible model under the chosen tier.  
**Reason:** The separate calculation would otherwise imply savings that are not additional.

## 6. Disclose hypothetical discount
**Decision:** The 20% Meterline discount is labelled hypothetical and unverified.  
**Reason:** It must not be represented as an approved or available customer offer.

## 7. Be explicit about inactive features
**Decision:** Price-alert preference storage is not described as active price monitoring; Meterline interest capture is not described as automatic follow-up.  
**Reason:** Saving a preference is different from operating a background service.

## 8. Link-based public reports
**Decision:** Public reports can be viewed by anyone with the report link.  
**Reason:** This supports shareability; users should avoid putting confidential information into reports.

## 9. Server-side secrets
**Decision:** Provider secrets and service credentials are used server-side.  
**Reason:** Secrets must not be exposed to browser clients or committed to source control.

## 10. Supabase permissions
**Decision:** Grant required table privileges to the service role in addition to configuring RLS appropriately.  
**Reason:** RLS bypass does not itself grant SQL table privileges.
