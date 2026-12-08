import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Email preferences | Wiftco', description: 'Manage your Wiftco email subscription preferences.', robots: { index: false, follow: false }, alternates: { canonical: '/unsubscribe' } };
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }
