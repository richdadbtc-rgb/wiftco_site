import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata('/download');

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
