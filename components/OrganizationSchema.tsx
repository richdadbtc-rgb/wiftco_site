import { BUSINESS } from '@/lib/business';
import { LINKS } from '@/lib/tokens';
import { SITE_URL } from '@/lib/seo';

export default function OrganizationSchema() {
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization', '@id': `${SITE_URL}/#organization`,
        name: BUSINESS.brandName, legalName: BUSINESS.legalName, url: SITE_URL,
        logo: `${SITE_URL}/wiftco%20icon.png`,
        description: 'Nigerian technology company developing communication, connectivity and everyday digital-service platforms.',
        email: BUSINESS.supportEmail, telephone: '+2348147088231',
        address: { '@type': 'PostalAddress', streetAddress: 'No. 10 Shuwumi Street, Igan-Igando', addressLocality: 'Lagos', addressRegion: 'Lagos', addressCountry: 'NG' },
        contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: BUSINESS.supportEmail, telephone: '+2348147088231', url: `${SITE_URL}/contact` },
        sameAs: [LINKS.x, LINKS.instagram, LINKS.linkedin, LINKS.tiktok],
      },
      { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: 'Wiftco', url: SITE_URL, inLanguage: 'en-NG', publisher: { '@id': `${SITE_URL}/#organization` } },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
