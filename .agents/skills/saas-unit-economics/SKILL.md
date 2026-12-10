---
name: saas-unit-economics
description: Cost, margin and profit modelling for Zenha Pro (and any paid plan in this project). Use when estimating what we pay as users grow (AI tokens, voice minutes, Cloudflare, domain, email, error tracking, app stores, payment gateway, VAT, corporate tax), cost per specialist, gross margin, contribution, LTV, CAC ceiling, payback, break-even, or a period P&L (monthly, quarterly, annual net profit). Not for setting prices alone (use pricing-mastery) or growth targets alone (use growth-targets).
---

# SaaS Unit Economics

**Philosophy in one line:** every price must leave a healthy margin after the costs that grow with each user, and every number in the model is either sourced and dated or written as a named assumption the owner can change.

Schools behind it (details and sources in `references/philosophy.md`):
- **Gross margin as the health check:** traditional software medians ≈ 80% (Benchmarkit 2026); AI products run lower (ICONIQ ≈ 45% → 53%; Bessemer cloud 65–70%). AI-heavy features must be metered so margin stays in the software range.
- **David Skok (For Entrepreneurs):** LTV:CAC ≥ 3 and CAC payback ≤ 12 months for SMB; read the two together.
- **Driver-based modelling:** costs and revenue come from drivers (users, requests, minutes, transactions), never from a single guessed total.
- **Cost of data:** cheaper is not always allowed: free AI tiers may use prompts to improve the provider's products (Gemini API terms), so health data goes to paid tiers.

## The 10 rules
1. Split costs into **variable per user** (AI, voice, payment fee), **step-fixed** (Workers plan, email, error tracking, store accounts), **one-time** (legal, pentest), and **taxes** (VAT on the price, corporate tax on profit).
2. Model AI by drivers: requests × tokens in/out × price per 1M tokens, with average use of the allowance (not 100%), and a worst-case line at 100%.
3. Never assume free tiers at scale: they have daily limits and data-use terms; model paid rates, show the free tier as upside.
4. Prices in Egypt and Saudi are treated as VAT-inclusive unless decided otherwise: net revenue = price ÷ (1 + VAT).
5. Payment fees per transaction (percent + fixed); longer billing periods mean fewer transactions.
6. Convert USD costs at a dated exchange rate and show sensitivity to a weaker pound.
7. Report per period: gross revenue → VAT → net revenue → variable costs → gross profit (margin %) → fixed/one-time → operating profit → marketing/team (named assumptions) → profit before tax → tax → net profit.
8. Unit view per paid specialist: ARPU, variable cost, contribution, LTV = contribution ÷ monthly churn, CAC ceiling = LTV ÷ 3, payback = CAC ÷ contribution.
9. Show at least base and conservative scenarios; never only the optimistic one.
10. Re-run monthly with actuals (requests, minutes, transactions, churn); replace assumptions with data as it arrives.

## Workflow
1. List cost drivers from the product (read README versions and docs/scale_plan_AR.md).
2. Price each driver from a dated source (`references/cost-sheet-2026-12.md`); flag conflicts.
3. Build the unit model per tier, then multiply by the target curve from growth-targets.
4. Produce the period P&L and annual totals; compute margins and break-even.
5. State the assumptions the owner must confirm, and what would break the model (exchange rate, AI price rises, churn).

## Never
- Never present an invented cost, salary, market size or conversion as fact; label it an assumption with who should set it.
- Never hide taxes or payment fees in "other".
- Never send the user's private data to external tools.
- Tax and legal treatment must be confirmed by an accountant before launch.

## References
- `references/philosophy.md` — benchmarks and sources.
- `references/cost-sheet-2026-12.md` — every unit cost used, with source and date.
