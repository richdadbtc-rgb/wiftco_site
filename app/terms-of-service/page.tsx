import type { Metadata } from 'next';
import Link from 'next/link';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import Container from '@/components/Container';
import PageHeader from '@/components/PageHeader';
import { BUSINESS } from '@/lib/business';
import { SC } from '@/lib/tokens';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Terms of Service — Wiftco',
  description: 'Terms for Wiftco accounts, communications, wallet funding, bill payments, Ben assistance and related digital services.',
  alternates: { canonical: '/terms-of-service' },
  openGraph: {
    title: 'Terms of Service — Wiftco',
    description: 'Understand your responsibilities and rights when using Wiftco.',
    url: '/terms-of-service',
  },
};

type LegalSection = { id: string; title: string; paragraphs: string[] };

const sections: LegalSection[] = [
  { id: 'about', title: '1. About these terms', paragraphs: [
    `These Terms of Service apply to Wiftco’s website, mobile app and the services made available through them. Wiftco is operated by ${BUSINESS.legalName}, a Nigerian ${BUSINESS.businessType.toLowerCase()} registered with the Corporate Affairs Commission under ${BUSINESS.registration}.`,
    'Read these terms before creating an account or using a service. A feature may have additional eligibility requirements or provider terms that you will be shown before using it. Where a separate agreement or consent is required, it must be completed through the relevant process.',
  ] },
  { id: 'accounts', title: '2. Accounts and eligibility', paragraphs: [
    'You must be legally able to enter into an agreement and meet the eligibility requirements of the services you use. Provide accurate registration and profile information, keep it up to date, and only use an identity or business account you are authorised to use.',
    'Some services require an active account, identity verification, consent or service-provider approval. Completing one verification does not guarantee access to every feature or provider.',
  ] },
  { id: 'security', title: '3. Account security and authorisation', paragraphs: [
    'Keep your password, transaction PIN, one-time codes and device access secure. Do not share them or send them to support by email or chat. Use the protected confirmation screens in the app when authorising a financial action.',
    'Report suspected unauthorised access or transactions promptly. We may require you to sign in again, verify ownership or complete additional checks to protect your account. Reporting an incident does not remove any rights you have under applicable law.',
  ] },
  { id: 'services', title: '4. Services and third-party providers', paragraphs: [
    'Wiftco provides access to communications, connectivity and everyday digital services. Features, coverage and eligibility can vary by location, device, account status and the providers supporting a service.',
    'Payments, funding accounts, identity checks, airtime, data and utilities may involve authorised third parties. Their relevant conditions apply alongside these terms. Wiftco does not represent itself as a bank, mobile network operator or spectrum owner.',
  ] },
  { id: 'payments', title: '5. Wallet funding, prices and payments', paragraphs: [
    'Review the amount, currency, service details and displayed charges before confirming a payment. A bank or other external provider may apply its own charges. Check any funding-account details and eligibility information shown in the app.',
    'Reserved funds may be temporarily unavailable while an original transaction is checked. A pending, processing or unconfirmed status does not by itself establish delivery or refund eligibility. Use the original reference to check its status and contact support about an unresolved hold.',
    'Do not initiate duplicate payments merely because confirmation is delayed. We investigate reported errors, unauthorised activity and disputed charges through the appropriate support and provider processes.',
  ] },
  { id: 'bills', title: '6. Airtime, data and bill payments', paragraphs: [
    'Check the network or biller, plan, recipient number, meter or smartcard details, amount and any customer-verification result before authorising a purchase. A fulfilled digital service sent to the details you supplied may not be reversible.',
    'Fulfilment can depend on a network, biller or other provider. If you have not received a service, report the original reference even if a provider has reported success. We may need to reconcile the payment and confirm delivery with the provider before resolving it.',
  ] },
  { id: 'refunds', title: '7. Failed payments, reversals and refunds', paragraphs: [
    'Failed, duplicated, incorrectly charged and undelivered transactions are reviewed under our Refund Policy and applicable law. An investigation may require confirmation from a bank or service provider. Submitting a request does not itself establish that a refund has been approved.',
    'Our policies do not remove a refund, remedy or other consumer protection that cannot lawfully be excluded. Contact support with the transaction reference and relevant details, without sending passwords, PINs or one-time codes.',
  ] },
  { id: 'communications', title: '8. Communications and your content', paragraphs: [
    'Use messaging, calling and shared-content features lawfully and respect other people’s privacy and rights. Connectivity and call quality can depend on your device, internet connection, coverage and the services involved.',
    'You retain your rights in the content you provide. You give Wiftco the permission needed to host, process and deliver it for the features you use. You must have the necessary rights or permission to share that content.',
  ] },
  { id: 'ben', title: '9. Ben assistance', paragraphs: [
    'Ben can provide general explanations, recommendations and supported account-information tools. AI-generated explanations can be incomplete or incorrect. Check important information against your account records, the relevant provider and an appropriate professional where needed.',
    'General educational help may use an external AI provider through Wiftco’s approved public-topic prompts. In the current integration, these prompts do not contain your private account records or financial tool results. Never put passwords, PINs, one-time codes or identity numbers into a conversation.',
    'A recommendation, draft or proposed action is not a completed payment. Financial actions require the relevant authenticated app flow and any required PIN or other confirmation. Ben’s explanations do not guarantee service availability, delivery, returns or future financial outcomes.',
  ] },
  { id: 'acceptable-use', title: '10. Acceptable use', paragraphs: [
    'Do not use Wiftco for fraud, impersonation, scams, unlawful harassment, infringement or other illegal activity. Do not attempt unauthorised access, collect another person’s credentials, bypass verification or security controls, disrupt services or abuse account and payment limits.',
    'We may investigate misuse and restrict affected access where reasonably necessary to protect people, comply with law or respond to security risks. Such action remains subject to applicable consumer protections and the handling of outstanding transactions.',
  ] },
  { id: 'privacy', title: '11. Privacy and account deletion', paragraphs: [
    'Review our Privacy Policy and the notices shown when a feature requests personal information or consent. Certain identity, payment and service providers need information to verify eligibility, process a transaction or fulfil a requested service.',
    'You can request account closure and associated-data deletion through our account-deletion page. We may need to verify ownership. Information required for financial records, fraud prevention, disputes or other legal obligations may need to be retained. Closing an account does not automatically resolve an outstanding payment, balance or refund enquiry.',
  ] },
  { id: 'intellectual-property', title: '12. Wiftco materials', paragraphs: [
    'Wiftco branding, software, designs and other original materials belong to Wiftco or the relevant rights holder. You may use the website and app for their intended purposes, but may not copy, sell or distribute protected materials without permission or another lawful basis. These terms do not transfer ownership of your own content to Wiftco.',
  ] },
  { id: 'availability', title: '13. Availability and service changes', paragraphs: [
    'Features may be updated, maintained, restricted or discontinued, and interruptions can occur. Where reasonably practicable, we will provide notice of material service changes or planned interruptions affecting you. A description of a future or testing feature does not guarantee a launch date or availability.',
    'Changes to service availability do not cancel obligations or remedies relating to transactions already accepted. Contact support about an outstanding paid service, reserved funds or unresolved refund.',
  ] },
  { id: 'rights', title: '14. Your rights and resolving concerns', paragraphs: [
    'These terms are subject to applicable Nigerian law and any other mandatory protections that apply to you. Nothing in these terms excludes or limits a responsibility, liability or consumer right that cannot lawfully be excluded or limited.',
    'You may contact support to help resolve a concern. You also retain the right to approach a relevant regulator or a court with jurisdiction; these terms do not require you to waive those rights.',
  ] },
  { id: 'updates', title: '15. Updates to these terms', paragraphs: [
    'We may update these terms as Wiftco develops. The latest version and its effective date will be available on this page. We will provide notice of material changes and request agreement where required. Updates do not retrospectively remove rights relating to an earlier transaction.',
  ] },
];

export default function TermsOfServicePage() {
  return (
    <div className="wf-public wf-document" style={{ fontFamily: SC.font, color: SC.ink, background: SC.card }}>
      <Nav />
      <PageHeader eyebrow="LEGAL" title="Terms of Service" subtitle="Understand your responsibilities and rights when using Wiftco’s website, app and digital services." />
      <main className={styles.main}>
        <Container>
          <div className={styles.notice}>
            <strong>Effective 2 December 2026</strong>
            <span>These terms do not reduce any consumer rights you have under applicable law.</span>
          </div>
          <div className={styles.layout}>
            <aside className={styles.contents}>
              <nav aria-label="Terms of Service contents">
                <h2>On this page</h2>
                <ol>
                  {sections.map((section) => <li key={section.id}><a href={`#${section.id}`}>{section.title.replace(/^\d+\. /, '')}</a></li>)}
                  <li><a href="#contact">Contact us</a></li>
                </ol>
              </nav>
            </aside>
            <article className={styles.article} aria-label="Wiftco Terms of Service">
              {sections.map((section) => (
                <section key={section.id} id={section.id} className={styles.section} aria-labelledby={`${section.id}-heading`}>
                  <h2 id={`${section.id}-heading`}>{section.title}</h2>
                  {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  {section.id === 'refunds' && <Link className={styles.textLink} href="/refund-policy">Read the Refund Policy →</Link>}
                  {section.id === 'privacy' && <div className={styles.relatedLinks}><Link href="/privacy">Privacy Policy →</Link><Link href="/account-deletion">Request account deletion →</Link></div>}
                </section>
              ))}
              <section id="contact" className={`${styles.section} ${styles.contact}`} aria-labelledby="contact-heading">
                <h2 id="contact-heading">16. Contact us</h2>
                <p>For questions about these terms or a service concern, contact {BUSINESS.legalName}.</p>
                <address>
                  <a href={`mailto:${BUSINESS.supportEmail}`}>{BUSINESS.supportEmail}</a>
                  <a href={BUSINESS.supportPhoneHref}>{BUSINESS.supportPhoneDisplay}</a>
                  <span>{BUSINESS.address}</span><span>CAC {BUSINESS.registration}</span>
                </address>
              </section>
            </article>
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  );
}
