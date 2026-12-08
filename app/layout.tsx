import type { Metadata } from 'next';
import { SITE_URL, PUBLIC_PAGES, SOCIAL_IMAGE } from '@/lib/seo';
import OrganizationSchema from '@/components/OrganizationSchema';
import './globals.css';
import BenFloatingButton from '@/components/BenFloatingButton';
import CookieConsent from '@/components/CookieConsent';
import SmoothMotion from '@/components/SmoothMotion';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: PUBLIC_PAGES['/'].title,
  description: PUBLIC_PAGES['/'].description,
  applicationName: 'Wiftco',
  robots: { index: true, follow: true },
  openGraph: { siteName: 'Wiftco', type: 'website', locale: 'en_NG', images: [SOCIAL_IMAGE] },
  twitter: { card: 'summary_large_image', images: [SOCIAL_IMAGE.url] },
  icons: { icon: [{ url: '/wiftco%20icon.png', type: 'image/png' }], shortcut: '/wiftco%20icon.png', apple: '/wiftco%20icon.png' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body>
        {children}
        <OrganizationSchema />
        <CookieConsent />
        <BenFloatingButton />
        <SmoothMotion />
      </body>
    </html>
  );
}
