import type { Metadata } from 'next';

export const SITE_URL = 'https://www.wiftco.com';
export const SOCIAL_IMAGE = { url: '/opengraph-image', width: 1200, height: 630, alt: 'Wiftco — communication, connectivity and everyday digital services' };
export const PUBLIC_PAGES = {
  '/': { title: 'Wiftco | Messaging, Calls & Everyday Digital Services', description: 'Connect with Wiftco: message, make internet calls, buy airtime and data, and access supported bill payments. Available on Android through Google Play Early Access.' },
  '/features': { title: 'Messaging, Calls, Wallet & App Features | Wiftco', description: 'Explore Wiftco messaging, voice and video calls, wallet services, airtime, data and bill payments. See what is available and what needs partner integration.' },
  '/download': { title: 'Download Wiftco for Android | Google Play Early Access', description: 'Get Wiftco on Google Play for Android. Connect, chat, call and access everyday digital services. Sign up for product updates; iPhone availability is coming soon.' },
  '/about': { title: 'About Wiftco Tech Services | Built in Nigeria', description: 'Meet Wiftco Tech Services, a Nigerian technology company building simpler access to communication, connectivity, payments and everyday digital services.' },
  '/pricing': { title: 'Plans, Pricing & Service Availability | Wiftco', description: 'Understand Wiftco plans and service availability. Connectivity and partner-led commercial terms are announced when the relevant services are ready.' },
  '/business': { title: 'Business & Digital Service Integrations | Wiftco', description: 'Explore Wiftco business opportunities in digital-service distribution, telecom partnerships and future APIs built around authorised provider integrations.' },
  '/business/partnerships': { title: 'Telecom & Technology Partnerships | Wiftco', description: 'Work with Wiftco on authorised voice, messaging, eSIM, airtime, data and infrastructure integrations. Contact our telecom and technology partnerships team.' },
  '/security': { title: 'Account Security & Privacy Controls | Wiftco', description: 'Learn how Wiftco approaches account protection, privacy, payment authorisation, transaction reconciliation and responsible use of Ben.' },
  '/press': { title: 'Press, Media Enquiries & Brand Resources | Wiftco', description: 'Contact Wiftco for media enquiries, company information, approved brand resources and up-to-date product-stage details.' },
  '/blog': { title: 'Product, Design & Engineering Notes | Wiftco Blog', description: 'Explore Wiftco notes on product design, engineering, communication and digital services, including the thinking behind Ben and user authorisation.' },
  '/careers': { title: 'Careers in Engineering, Design & Operations | Wiftco', description: 'Explore opportunities at Wiftco across engineering, design, operations and growth. Learn about our team and building digital services for Nigeria.' },
  '/help': { title: 'Help & Support for Your Wiftco Account', description: 'Find Wiftco support topics for chat, calls, account security, identity verification, wallet services and bill payments, or contact our support team.' },
  '/contact': { title: 'Contact Wiftco | Customer Support & Business Enquiries', description: 'Contact Wiftco Tech Services for account support, transaction enquiries, digital services and business questions. Find our email, phone and Lagos address.' },
  '/privacy': { title: 'Privacy Policy & Your Data Choices | Wiftco', description: 'Read how Wiftco collects, uses and protects personal information, and learn about your privacy choices, launch-update consent and account deletion.' },
  '/cookie-policy': { title: 'Cookie Policy & Website Preferences | Wiftco', description: 'Learn how Wiftco uses necessary and optional cookies, and how to manage website preferences for analytics, functionality and marketing.' },
  '/terms-of-service': { title: 'Terms of Service | Wiftco', description: 'Read the terms for using the Wiftco website, mobile app and supported services, including accounts, payments, authorisation, privacy and your rights.' },
  '/refund-policy': { title: 'Refund Policy for Payments & Digital Services | Wiftco', description: 'Read how Wiftco handles eligible failed, duplicate and undelivered transactions, digital-service refunds and how to contact support about a payment.' },
  '/account-deletion': { title: 'Request Account & Personal Data Deletion | Wiftco', description: 'Learn how to request deletion of your Wiftco account and associated personal data, what verification is needed and which records may need to be retained.' },
} as const;
export type PublicPath = keyof typeof PUBLIC_PAGES;

export function pageMetadata(path: PublicPath): Metadata {
  const { title, description } = PUBLIC_PAGES[path];
  return {
    title, description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: 'website', siteName: 'Wiftco', locale: 'en_NG', images: [SOCIAL_IMAGE] },
    twitter: { card: 'summary_large_image', title, description, images: [SOCIAL_IMAGE.url] },
  };
}
