'use client';
import Container from '@/components/Container';
import LaunchSignup from '@/components/LaunchSignup';


interface CTABandProps {
  title?: string;
  sub?: string;
}

export default function CTABand({
  title = 'Get early access',
  sub = 'Be first in line when Wiftco opens to the public.',
}: CTABandProps) {
  return <section className="wf-newsletter"><Container><div className="wf-newsletter-grid"><div><span className="wf-kicker">STAY CONNECTED</span><h2>{title}</h2><p>{sub}</p></div><LaunchSignup source="cta" stacked /></div></Container></section>;
}
