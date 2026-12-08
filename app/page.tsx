import { pageMetadata } from '@/lib/seo';
export const metadata = pageMetadata('/');
import Link from 'next/link';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import { LINKS } from '@/lib/tokens';
import { IcoChat, IcoPhone, IcoGlobe, IcoWallet, IcoBot, IcoShield, IcoCheck, IcoBolt } from '@/components/icons';

const services = [
  { name: 'Messages', title: 'Your people. A little closer.', copy: 'From quick check-ins to long conversations, keep your favourite people in the loop.', Icon: IcoChat, status: 'In the app' },
  { name: 'Voice & video', title: 'Make time for a real catch-up.', copy: 'Internet-based voice and video calls, right where your conversations happen.', Icon: IcoPhone, status: 'In the app' },
  { name: 'Everyday payments', title: 'Less switching. More living.', copy: 'Top up airtime, buy data and manage supported bills from your Wiftco wallet.', Icon: IcoWallet, status: 'Supported services' },
];

export default function HomePage() {
  return <main className="wf-home">
    <a className="wf-skip" href="#main-content">Skip to content</a>
    <Nav />
    <section className="wf-hero" id="main-content">
      <div className="wf-wrap wf-hero-grid">
        <div className="wf-hero-copy">
          <span className="wf-kicker"><IcoBolt size={17} /> MORE SERVICES. MORE POSSIBILITIES.</span>
          <h1>Big connections.<br /><span>Everyday magic.</span></h1>
          <p>Talk, share, top up and keep life moving.<br className="wf-desktop-break" /> Your everyday world, together in Wiftco.</p>
          <div className="wf-actions"><a className="wf-button wf-button-white" href={LINKS.playStore} target="_blank" rel="noreferrer">Get Wiftco for Android</a><Link className="wf-button wf-button-glass" href="/features">See what’s inside</Link></div>
          <span className="wf-hero-caption">Available on Google Play · Early Access</span>
        </div>
        <div className="wf-hero-art">
          <div className="wf-orbit wf-orbit-one" /><div className="wf-orbit wf-orbit-two" />
          <div className="wf-photo"><img src="/people/home-connection.png" alt="Friends sharing a happy moment around a phone" fetchPriority="high" /></div>
          <div className="wf-float-card wf-float-chat"><span className="wf-icon mint"><IcoChat size={24} /></span><div><b>Good conversations.</b><small>Great connections.</small></div></div>
          <div className="wf-float-card wf-float-call"><span className="wf-icon purple"><IcoPhone size={24} /></span><div><b>Let’s catch up</b><small>Voice & video in one app</small></div><span className="wf-wave" aria-hidden="true"><i/><i/><i/><i/><i/></span></div>
          <span className="wf-spark" aria-hidden="true">✦</span>
        </div>
      </div>
    </section>
    <div className="wf-benefits"><div className="wf-wrap">{[[IcoChat,'Built for connection'],[IcoWallet,'Everyday convenience'],[IcoShield,'You’re in control'],[IcoGlobe,'Built in Nigeria']].map(([Icon,label])=>{const ItemIcon=Icon as typeof IcoChat;return <span key={String(label)}><ItemIcon size={21}/>{String(label)}</span>})}</div></div>
    <section className="wf-section wf-wrap" aria-labelledby="everyday-heading">
      <div className="wf-section-head"><span className="wf-label">A LITTLE LESS COMPLICATED</span><h2 id="everyday-heading">One app. So many<br />ways to make your day.</h2><p>For the people you love and the things you need to get done.</p></div>
      <div className="wf-service-grid">{services.map(({name,title,copy,Icon,status})=><article className="wf-service-card" key={name}><div className="wf-card-top"><span className="wf-icon"><Icon size={29}/></span><span className="wf-badge">{status}</span></div><span className="wf-card-label">{name}</span><h3>{title}</h3><p>{copy}</p><Link href="/features">Explore {name.toLowerCase()}</Link></article>)}</div>
    </section>
    <section className="wf-section wf-wrap">
      <div className="wf-feature-panel"><div className="wf-panel-photo"><img src="/people/product-call.png" alt="Staying connected through a Wiftco call" loading="lazy"/><span className="wf-photo-label"><IcoPhone size={20}/> A familiar voice. A better day.</span></div><div className="wf-panel-copy"><span className="wf-label">CONNECTION IS EVERYTHING</span><h2>More “how are you?”<br />Less “which app?”</h2><p>Bring your messages, internet calls and everyday digital services together. Spend less time switching and more time on what matters.</p><Link className="wf-button wf-button-purple" href="/features">Find your Wiftco</Link></div></div>
    </section>
    <section className="wf-section wf-wrap wf-duo">
      <article className="wf-ben-panel"><span className="wf-icon"><IcoBot size={36}/></span><span className="wf-label">A LITTLE HELP GOES A LONG WAY</span><h2>Say hello<br />to Ben.</h2><p>Your Wiftco assistant. Get help finding your way around the app and understanding supported services.</p><Link href="/features">Meet your in-app assistant</Link><div className="wf-ben-conversation" aria-label="Example conversation"><span>Hi Ben, what can I do with Wiftco?</span><div><IcoBot size={22}/><p>Let’s explore messages, calls and everyday services together.</p></div></div></article>
      <article className="wf-connect-panel"><span className="wf-icon"><IcoGlobe size={36}/></span><span className="wf-label">THE NEXT CHAPTER</span><h2>A more connected<br />tomorrow.</h2><p>We’re developing simpler digital connectivity with authorised network partners. eSIM and network services are subject to partner integration and availability.</p><span className="wf-badge">Partner integration in progress</span><Link href="/business/partnerships">Explore telecom partnerships</Link><div className="wf-connect-symbol" aria-hidden="true"><IcoGlobe size={150}/><span><IcoBolt size={34}/></span></div></article>
    </section>
    <section className="wf-section wf-wrap wf-control"><div><span className="wf-icon"><IcoShield size={30}/></span><h2>Simple feels good.<br />Secure feels even better.</h2></div><div><p>Clear choices and explicit authorisation for sensitive actions. You stay in charge of your Wiftco experience.</p><ul>{['Review supported payments before you confirm','Keep track of your wallet activity','Get help when you need it'].map(t=><li key={t}><IcoCheck size={20}/>{t}</li>)}</ul><Link href="/security">Explore security at Wiftco</Link></div></section>
    <section className="wf-download"><div className="wf-wrap"><span className="wf-label">YOUR NEXT CONNECTION STARTS HERE</span><h2>Good things happen<br />when we connect.</h2><p>Bring a little more possibility to your every day.</p><a className="wf-button wf-button-white" href={LINKS.playStore} target="_blank" rel="noreferrer">Download Wiftco</a><small>Android · Google Play Early Access</small></div></section>
    <Footer />
  </main>;
}
