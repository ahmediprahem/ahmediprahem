"""Offline review only. Snapshot of worker/admin/billing.mjs at 6a9fd1cda9406153f5d41cb7fab16f55de52e689.
The live catalog is editable and visibility is controlled by the owner.
"""
from html import escape

# Totals for 1, 3, 6 and 12 months. Never derive the longer terms by rounding.
PRICES = {
  "free": {
    "EGP": [0, 0, 0, 0],
    "SAR": [0, 0, 0, 0],
    "USD": [0, 0, 0, 0]
  },
  "basic": {
    "EGP": [399, 1139, 2149, 3990],
    "SAR": [99, 285, 535, 990],
    "USD": [19, 54, 103, 190]
  },
  "pro": {
    "EGP": [799, 2279, 4299, 7990],
    "SAR": [199, 569, 1075, 1990],
    "USD": [39, 111, 211, 390]
  },
  "clinic": {
    "EGP": [2000, 5700, 10800, 20000],
    "SAR": [499, 1425, 2695, 4990],
    "USD": [99, 282, 535, 990]
  }
}
CURRENCIES = {'EGP': 'مصر · جنيه مصري', 'SAR': 'الخليج · ريال سعودي', 'USD': 'باقي الدول · دولار أمريكي'}
PAID = {'basic': 'أساسي', 'pro': 'احترافي', 'clinic': 'عيادة'}
TERMS = ('شهر', '3 أشهر', '6 أشهر', 'سنة')


def comparison():
    groups = []
    for currency, label in CURRENCIES.items():
        rows = []
        for i, term in enumerate(TERMS):
            cells = ''.join(f'<td dir="ltr">{PRICES[key][currency][i]:,}</td>' for key in PAID)
            rows.append(f'<tr><th scope="row">{term}</th>{cells}</tr>')
        headings = ''.join(f'<th scope="col">{name}</th>' for name in PAID.values())
        opened = ' open' if currency == 'EGP' else ''
        groups.append(f'<details class="rates"{opened}><summary>{escape(label)}</summary>'
                      f'<table aria-label="{escape(label)}"><thead><tr><th scope="col">المدة</th>{headings}</tr></thead>'
                      f'<tbody>{"".join(rows)}</tbody></table></details>')
    return """<aside id="review-prices" aria-label="أسعار الباقات">
<p><strong>معاينة داخلية للأسعار · ديسمبر 2026</strong></p>
<p>هذه إجماليات المدة كاملة شاملة الضريبة حسب كتالوج المشروع. «بداية» مجانية. «عيادة» بالتواصل المباشر. افتح العملة لمقارنة الأسعار، وراجع السعر المتاح في حسابك قبل أي تحويل.</p>""" + ''.join(groups) + '</aside>'


def insert(page):
    marker = '<div class="signup-actions">'
    if page.count(marker) != 1:
        raise ValueError('Missing or duplicate registration section')
    style = """#review-prices{margin:22px 0;padding:14px;background:#e8f7f1;border-radius:18px}
.rates{padding:12px}.rates table{font-size:clamp(13px,2.7vw,17px);table-layout:fixed}
.rates th,.rates td{padding:10px 1px;text-align:center;font-variant-numeric:tabular-nums}
.rates summary{color:var(--deep)}.rates th[scope=row]{background:transparent;color:var(--ink)}
"""
    return page.replace(marker, comparison()+marker).replace('</style>', style+'</style>', 1)
