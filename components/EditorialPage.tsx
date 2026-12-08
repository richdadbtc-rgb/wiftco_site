import Nav from './Nav';
import Footer from './Footer';
import Container from './Container';
import Link from 'next/link';
import { IcoBolt, IcoBot, IcoChat, IcoGlobe, IcoPhone, IcoShield, IcoWallet } from './icons';
export type EditorialItem = { title: string; body: string; tag?: string };
const images: Record<string,string> = { PRODUCT:'product-call', PLANS:'plans-early-access', 'BUSINESS & TECHNOLOGY':'partnership-team', 'SECURITY BY DESIGN':'security-engineers', 'ABOUT WIFTCO':'about-team', 'PRESS & MEDIA':'press-interview' };
function iconFor(title:string) {
  if (/Ben|AI|assistant/i.test(title)) return IcoBot;
  if (/voice|call|video/i.test(title)) return IcoPhone;
  if (/message|conversation|community/i.test(title)) return IcoChat;
  if (/wallet|transaction|service|payment/i.test(title)) return IcoWallet;
  if (/security|privacy|fraud|control/i.test(title)) return IcoShield;
  return IcoGlobe;
}
export default function EditorialPage({eyebrow,title,intro,items,cta}:{eyebrow:string;title:string;intro:string;items:EditorialItem[];cta?:{label:string;href:string}}){
  return <main className="wf-public wf-editorial"><Nav/>
    <section className="wf-inner-hero"><Container><div className="wf-inner-grid"><div><span className="wf-kicker"><IcoBolt size={18}/>{eyebrow}</span><h1>{title}</h1><p>{intro}</p>{cta&&<Link href={cta.href} className="wf-button wf-button-white">{cta.label}</Link>}</div><figure className="wf-inner-photo"><img src={`/people/${images[eyebrow]||'product-call'}.png`} alt={eyebrow==='PRODUCT'?'A woman enjoying a phone conversation':`People at the heart of ${eyebrow.toLowerCase()}`} fetchPriority="high"/><figcaption>More services. More possibilities.</figcaption></figure></div></Container></section>
    <section className="wf-page-section"><Container><div className="wf-editorial-grid">{items.map(item=>{const Icon=iconFor(item.title);return <article className="wf-info-card" key={item.title} id={/connectivity/i.test(item.title)?'connectivity':undefined}><div className="wf-card-top"><span className="wf-icon"><Icon size={28}/></span>{item.tag&&<span className="wf-badge">{item.tag}</span>}</div><h2>{item.title}</h2><p>{item.body}</p></article>})}</div></Container></section>
    <section className="wf-small-cta"><Container><div><span className="wf-label">KEEP EXPLORING</span><h2>A little more Wiftco.<br/>A little more possibility.</h2></div><Link className="wf-button wf-button-purple" href={cta?.href||'/download'}>{cta?.label||'Explore the app'}</Link></Container></section><Footer/></main>;
}
