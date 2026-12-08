'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LINKS } from '@/lib/tokens';

const items = [{label:'Explore Wiftco',href:'/features'}, {label:'Connectivity',href:'/features#connectivity'}, {label:'For business',href:'/business'}, {label:'About us',href:'/about'}, {label:'Help',href:'/help'}];
export default function Nav({dark=false}:{dark?:boolean}) {
  const path=usePathname();
  const [open,setOpen]=useState(false);
  const button=useRef<HTMLButtonElement>(null);
  useEffect(()=>{setOpen(false)},[path]);
  useEffect(()=>{const close=(event:KeyboardEvent)=>{if(event.key==='Escape'&&open){setOpen(false);button.current?.focus()}};document.addEventListener('keydown',close);return()=>document.removeEventListener('keydown',close)},[open]);
  return <header className={`wf-nav${dark?' wf-nav-dark':''}`}><nav className="wf-nav-inner" aria-label="Main navigation"><Link href="/" className="wf-brand" onClick={()=>setOpen(false)}><img src="/swiftco-logo.png" width="140" height="40" alt="Wiftco"/></Link><button ref={button} type="button" className="wf-menu-toggle" aria-expanded={open} aria-controls="wf-navigation" aria-label={open?'Close navigation':'Open navigation'} onClick={()=>setOpen(!open)}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">{open?<path d="m6 6 12 12M6 18 18 6"/>:<path d="M4 6h16M4 12h16M4 18h16"/>}</svg></button><div id="wf-navigation" className={`wf-nav-links${open?' is-open':''}`}>{items.map(item=><Link key={item.href} href={item.href} aria-current={path===item.href?'page':undefined} onClick={()=>setOpen(false)}>{item.label}</Link>)}<Link href="/business/partnerships" className="wf-nav-partners" onClick={()=>setOpen(false)}>Partnerships</Link><a className="wf-nav-download" href={LINKS.playStore} target="_blank" rel="noreferrer" onClick={()=>setOpen(false)}>Get the app</a></div></nav></header>;
}
