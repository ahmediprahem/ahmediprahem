---
name: seo-mastery
description: SEO and AI-search visibility method for the Zenha Pro site (zenhapro.com) and its articles. Use when planning, writing, reviewing or updating any public page or article (especially health, nutrition and supplement content), choosing keywords, building an article calendar, fixing technical SEO (titles, meta, schema, speed, indexing, internal links), checking how Google or AI answers show a topic, or measuring organic results. Not for the specialist app screens (admin.html) or clinical decisions, which need the owner's approval.
---

# SEO Mastery

**Philosophy in one line:** be the best, most trustworthy answer, written or reviewed by a named real expert, on a technically clean site, and measure success by brand and business results, not raw traffic.

It merges three schools (sources and details in `references/philosophy.md`):
- **Rand Fishkin (SparkToro):** most searches end without a click; build a known brand where the audience already is; measure branded search, direct visits and revenue.
- **Lily Ray (E-E-A-T):** shortcuts (bought links, mass AI content) always expire; real named experts win, in Google and in AI answers alike; good SEO *is* AI-search optimization.
- **Brian Dean (Backlinko):** find the best existing piece, make something clearly better (not just longer), then promote it to the people who linked to the old one.

## The 10 rules
1. Start from the searcher's question and intent, not the keyword; answer exactly what they need, better than anyone.
2. Win by being clearly better: more accurate, clearer, with something new (data, a table, local context). Length is not quality.
3. Real expertise with a name is the strongest edge: author or reviewer with credentials, first-hand experience, cited sources, review date.
4. No shortcuts: no bought links, no scaled AI text, no fake reviews or fake authors. They work until they are punished.
5. Technical basics first: fast, crawlable, indexable, mobile-first, one canonical URL per page.
6. Links still matter; earn them with content worth citing and real relationships.
7. Many searches end without a click: write so Google and AI can lift and credit your answer (direct answer first, tables, FAQs that mirror "People also ask").
8. AI search did not replace SEO; the same work gets you cited in AI Overviews and AI Mode.
9. Build the brand outside Google too (social, communities, partners); branded search and reputation are trust signals.
10. Measure outcomes (branded search, sign-ups, clients, revenue) and refresh content on a schedule.

## Workflow for a new article
1. **Pick the topic** from data, not guesses: volume, trend, and who ranks now (`references/keywords-supplements-eg.md`; refresh with Rampify `lookup_keywords`, which spends data credits — batch keywords in one call, cached results are free).
2. **Read the results page** for the main keyword (Rampify `include: ["results"]`, max 3–5 keywords): note who ranks (stores? Facebook? doctors?), the AI Overview claims and its sources, and every "People also ask" question. The gap is what they miss.
3. **Outline** with `references/article-template.md`: direct answer first, then who needs it / who doesn't, dose and timing, food alternatives, interactions and warnings, FAQs (verbatim PAA questions), sources, reviewer box.
4. **Write** in clear Egyptian-friendly Modern Arabic; one idea per paragraph; tables for doses and comparisons; no promises of cure or weight loss.
5. **Clinical gate:** every dose, limit, interaction or warning is checked against primary sources (NIH ODS, Cochrane, guidelines) and **approved by the owner/specialist before publishing**. Never publish clinical claims without that approval.
6. **On-page:** title ≤ 60 chars with the main keyword first, meta description ≤ 155 chars that promises the answer, one H1, descriptive H2s, Arabic-friendly slug, alt text, `Article` + `FAQPage` + `MedicalWebPage`/`Person` (reviewer) schema, internal links to the pillar page and 2–4 sibling articles.
7. **Publish & submit:** sitemap updated, URL inspected in Search Console, shared on the brand's channels.
8. **Measure at 4 and 12 weeks** (Search Console queries, CTR, position; branded search; sign-ups from the article) and refresh: update data, add new PAA questions, fix weak titles.

## Topic cluster model
One pillar page («المكملات الغذائية: محتاجها ولا لأ؟») links to every supplement article and each article links back. Small topics (inositol, BCAA, PCOS supplements in Egypt) become sections inside larger articles instead of thin standalone pages.

## Never
- Never publish or deploy anything to production without the owner's explicit permission; never publish admin.html.
- Never put the user's private data (email, client names) into external tools or requests.
- Never copy competitor text or images; never invent studies, numbers, reviews or credentials.
- Never use doorway pages, keyword stuffing, hidden text, or AI content published without expert review.

## References
- `references/philosophy.md` — the three schools, with sources.
- `references/keywords-supplements-eg.md` — Egypt Arabic supplement keyword data (Dec 2026) and the SERP gap.
- `references/article-template.md` — health/supplement article template and pre-publish checklist.
- `references/technical-checklist.md` — technical SEO and measurement checklist.
- `references/free-tools.md` — free SEO tools and what each is for.
- `references/keywords-tools-eg.md` — demand for on-site calculators and the food-calories database (Egypt).
