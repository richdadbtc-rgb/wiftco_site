#!/usr/bin/env python3
"""Read-only Wiftco public DNS inspection. No messages or DNS updates."""
import json
from pathlib import Path
import subprocess
from datetime import datetime, timezone


def records(name, kind):
    result = subprocess.run(['dig', '+short', '+time=4', '+tries=1', kind, name],
                            check=True, capture_output=True, text=True, timeout=10)
    return result.stdout.strip().splitlines()


def txt(name):
    return [row.strip('"').replace('" "', '') for row in records(name, 'TXT')]


def tags(record):
    return dict(item.strip().split('=', 1) for item in record.split(';') if '=' in item)


checks = {
    'domain': 'wiftco.com',
    'observed_at_utc': datetime.now(timezone.utc).isoformat(),
    'nameservers': records('wiftco.com', 'NS'),
    'dmarc': txt('_dmarc.wiftco.com'),
    'bimi': txt('default._bimi.wiftco.com'),
    'root_spf': [r for r in txt('wiftco.com') if r.startswith('v=spf1')],
    'resend_return_path_spf': [r for r in txt('send.wiftco.com') if r.startswith('v=spf1')],
    'resend_dkim_key_published': bool(txt('resend._domainkey.wiftco.com')),
    'changes_made': False,
}
policies = [tags(r) for r in checks['dmarc'] if r.startswith('v=DMARC1')]
checks['enforcement_published'] = len(policies) == 1 and policies[0].get('p') in ('quarantine', 'reject') and policies[0].get('pct', '100') == '100'
checks['bimi_record_published'] = any(r.startswith('v=BIMI1') for r in checks['bimi'])
checks['notes'] = ['Published DNS does not prove that actual messages pass aligned authentication.',
                   'Certificate validity, logo compliance and recipient display are not verified by this DNS-only check.']
output = Path(__file__).with_name('dns-audit.json')
output.write_text(json.dumps(checks, indent=2) + '\n')
print('DMARC enforcement published:', checks['enforcement_published'])
print('BIMI record published:', checks['bimi_record_published'])
print('Resend DKIM key published:', checks['resend_dkim_key_published'])
print('Saved:', output)
print('READ ONLY: no email, DNS or account changes.')
