# Wiftco Apple Branded Mail — 16 December 2026

Prepared: `wiftco-apple-branded-mail-1024.png`, copied unchanged from the existing app icon. PNG, 1024 × 1024, RGB, no alpha. Dimension/format checks passed; Apple approval is pending. No certificate purchase is required for this route. This does not activate the logo in Gmail.

1. Open https://business.apple.com/ and choose Get Started. Register as the organization owner, using the company's legal details and your own administrator details. Complete email/phone verification and review Apple's terms yourself.
2. In Settings > Organization > Verify Now, complete two supported verification methods. Domain Validation plus an accepted business document may be suitable; Apple also lists Business ID and App Store Connect options. Apple decides acceptance.
3. Copy the exact DNS TXT host/name and value Apple provides. This package contains no invented Apple verification token. Share that public record so the DNS entry can be prepared and checked.
4. In Brands > Branded Mail, select Set Up Branded Mail. Add/select Wiftco, upload the supplied logo, and add `wiftco.com` as the domain. Complete any separate domain proof Apple requests.
5. Apple requires DKIM-authenticated outgoing messages and enforced DMARC. The current public DMARC is `p=none`. Review real Wiftco Authentication-Results and all legitimate senders before changing enforcement; the presence of a Resend DKIM DNS key alone is insufficient.
6. Once authentication is confirmed, edit the existing DMARC record (do not create a duplicate). Proposed full-coverage policy: `v=DMARC1; p=quarantine; pct=100;`. Retain any other validated tags. Re-run `python3 ops/email-branding/check_dns.py` after DNS updates, complete Apple's review, then verify display in a real Apple Mail recipient inbox.

Still pending: owner registration, organization/brand approval, Apple's generated TXT record, authentication review, DNS account access and recipient display confirmation. No Apple account, DNS or sending configuration has been changed by this preparation.

Sources:
- Registration: https://support.apple.com/guide/business/sign-up-and-verify-your-organization-axm402206497/web
- Branded Mail setup: https://support.apple.com/guide/business/set-up-branded-mail-abcb28ad2a2d/web
- Email authentication requirements: https://support.apple.com/guide/business/verify-your-email-domain-for-branded-mail-abcb22cbade5/web
