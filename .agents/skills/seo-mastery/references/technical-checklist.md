# Technical SEO and measurement checklist

## Crawl and index
- robots.txt allows public pages; private/app pages (admin.html, client areas) are `noindex` and never in the sitemap.
- XML sitemap with only canonical, indexable URLs; submitted in Google Search Console and Bing Webmaster Tools.
- One canonical per page; https only; no duplicate www/non-www.
- `lang="ar" dir="rtl"`; hreflang only if multiple languages exist.

## Speed and UX (Core Web Vitals)
- LCP < 2.5 s, INP < 200 ms, CLS < 0.1 on mobile (PageSpeed Insights / Search Console report).
- Compress images (WebP/AVIF), set width/height, lazy-load below the fold; preload the main font; minimal JS on article pages.

## On-page
- Unique title and meta per page; one H1; logical H2/H3; descriptive Arabic slugs.
- Structured data: Organization, WebSite, Article, FAQPage, BreadcrumbList; Person for authors/reviewers.
- Internal links from high-traffic pages to new articles; no orphan pages; fix broken links.

## AI search readiness
- Direct answers at the top of sections; tables and lists; clear author/reviewer and dates.
- Do not block Google-Extended / major AI crawlers unless the owner decides to.
- Track whether AI Overviews cite us for target queries (Rampify `include: ["results"]`).

## Measure (monthly)
- Search Console: clicks, impressions, CTR, average position per page and query; queries containing the brand name.
- Analytics: sign-ups/bookings from organic and from each article.
- Refresh pages with high impressions and low CTR (title/meta) or positions 5–15 (content upgrade).
