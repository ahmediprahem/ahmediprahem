---
name: growth-targets
description: Setting customer and revenue targets for Zenha Pro by period (month, quarter, year): how many specialists to reach, trials needed, conversion, churn, plan and billing-period mix, and the scenarios (conservative, base, ambitious). Use when planning a launch, a year plan, quarterly goals, a marketing budget, or when checking whether targets are realistic. Pair with saas-unit-economics for profit and pricing-mastery for prices.
---

# Growth Targets

**Philosophy in one line:** a target is a funnel, not a wish: work backwards from paid specialists at period end to trials, sign-ups and reach, using benchmark rates until our own data replaces them.

Schools behind it (sources in `references/benchmarks.md`):
- **Bottom-up, driver-based forecasting:** leads → conversion → new customers → churn → net customers; re-drive monthly, review quarterly, forecast 90 days ahead with rolling updates.
- **Top-down sanity check:** compare the bottom-up plan with the reachable market; if no official market size exists, say so and use a proxy (directory counts) as a floor, not a fact.
- **Benchmarks as placeholders:** opt-in trial → paid 4–6% median, 10–15% top (ChartMogul via Userpilot); freemium 3–5% / 8–12%; SMB monthly churn ≈2% good, 5–7% common at low price points.

## The 10 rules
1. Targets are set at period end: paid specialists, free accounts, MRR, and plan mix.
2. Each period's new paid = (target − previous × (1 − churn per period)); trials needed = new paid ÷ conversion.
3. Use quarters for the year plan and months inside the first quarter of a launch.
4. Ramp: launch quarter uses the founders offer and personal selling; later quarters rely on content, referrals and ads.
5. Always give three scenarios; the base case uses mid benchmark rates, the conservative case uses the low ones.
6. Plan mix and billing-period mix are targets too (e.g., the middle tier ≥ 50%, prepaid periods ≥ 40%).
7. Free accounts are tracked as a pipeline, with their own conversion to paid.
8. Each target names its driver and owner action (what must happen to hit it).
9. Market size without an official source is shown as unknown; never invent it.
10. Compare actuals monthly; if a driver misses for two months, re-plan rather than hope.

## Workflow
1. Choose the horizon and periods.
2. Set end-of-period paid targets per scenario.
3. Back-solve new paid, trials, free sign-ups and reach per period.
4. Feed the curve into saas-unit-economics for revenue, cost and profit per period.
5. Write the actions per quarter (channels, offers, partnerships) and the leading indicators to watch.

## Never
- Never present a target as a forecast certainty; it is a plan with assumptions.
- Never invent market size, conversion or churn as fact; cite or label.
- Never share the user's private data with external tools.

## References
- `references/benchmarks.md` — conversion, churn and forecasting sources.
