"""Offline triage for a private GTM export. Never print raw names, IDs or values."""
import json
import sys
from pathlib import Path

DRAFT = Path(__file__).with_name('gtm-triggers.json')
EXPECTED = 'GTM-WR7J34V4'
PATTERN = '^marketing_(app|software|pricing|subscription|contact|trial|registration)_click$'


def permitted(trigger):
    filters = trigger.get('customEventFilter', [])
    if trigger.get('type') != 'CUSTOM_EVENT' or len(filters) != 1:
        return False
    item = filters[0]
    params = item.get('parameter', [])
    return (item.get('type') == 'MATCH_REGEX' and len(params) == 2
            and all(p.get('type') == 'TEMPLATE' for p in params)
            and {p['key']: p['value'] for p in params} == {'arg0': '{{_event}}', 'arg1': PATTERN})


def audit(version, draft=False):
    findings = []
    tags = version.get('tag', [])
    triggers = version.get('trigger', [])
    if not draft and version.get('container', {}).get('publicId') != EXPECTED:
        findings.append('Container identity missing or different')
    ids = [t['triggerId'] for t in triggers if permitted(t)]
    if len(ids) != 1 or len(triggers) != 1:
        findings.append('Expected one exact seven-click trigger. Review all other triggers')
    if draft and tags:
        findings.append('Draft must contain no tags')
    if not draft and not tags:
        findings.append('No tags to verify')
    for i, tag in enumerate(tags, 1):
        if tag.get('type') != 'gaawe':
            findings.append(f'Tag {i}: inspect other tag type or initialization manually')
            continue
        if not ids or tag.get('firingTriggerId') != ids or tag.get('setupTag') or tag.get('teardownTag'):
            findings.append(f'Tag {i}: review execution paths')
        consent = tag.get('consentSettings', {})
        required = consent.get('consentType', {}).get('list', [])
        if consent.get('consentStatus') != 'NEEDED' or not any(p.get('value') == 'analytics_storage' for p in required):
            findings.append(f'Tag {i}: check additional consent requirements')
        params = tag.get('parameter', [])
        if not any(p.get('key') == 'eventName' and p.get('value') == '{{Event}}' for p in params):
            findings.append(f'Tag {i}: review event name')
        if any(p.get('key') not in ('eventName', 'measurementIdOverride', 'measurementId', 'sendEcommerceData')
               or (p.get('key') == 'sendEcommerceData' and p.get('value') != 'false') for p in params):
            findings.append(f'Tag {i}: inspect additional parameters')
        if not any(p.get('key') in ('measurementIdOverride','measurementId') and
                   p.get('value') == 'G-WQRNY3KQ5S' for p in params):
            findings.append(f'Tag {i}: verify GA4 destination')
    if version.get('variable') or version.get('customTemplate') or version.get('transformation'):
        findings.append('Inspect variables, templates and transformations locally')
    return findings


if __name__ == '__main__':
    if len(sys.argv) > 2:
        sys.exit('Usage: python3 tools/seo_gtm_audit.py [private-export.json]')
    draft = len(sys.argv) == 1
    try:
        path = DRAFT if draft else Path(sys.argv[1])
        result = audit(json.loads(path.read_text(encoding='utf-8-sig'))['containerVersion'], draft)
    except (OSError, ValueError, TypeError, KeyError, AttributeError):
        sys.exit('Cannot inspect this export. Check the JSON structure locally.')
    print('Trigger-only draft' if draft else 'Private export', '- static checks only. Never authorizes activation.')
    for finding in result:
        print(finding)
    sys.exit(1 if result else 0)
