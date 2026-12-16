'use client';

import OutreachFields from './OutreachFields';
import SupportInbox from './SupportInbox';
import DashboardOverview from './DashboardOverview';
import AdminIcon from './AdminIcon';

import Image from 'next/image';
import EmailBody from './EmailBody';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

type AnyRow = Record<string, any>;
type Session = { email: string; first_name: string; last_name: string; is_superuser: boolean };
const sections = [
  ['dashboard','Dashboard','⌂',''],
  ['support','Live support','?','CUSTOMER CARE'],
  ['users','Users','♙','MANAGEMENT'], ['kyc','KYC Verification','◇',''], ['subscribers','Email Subscribers','✉',''], ['campaigns','Email all users','✉',''],
  ['wallets','Wallets','▣','SERVICES'], ['transactions','Transactions','↔',''], ['esims','eSIM Management','◉',''], ['telecom','Telecom','⌁',''],
  ['partnerships','Overview','◆','PARTNERSHIPS'], ['companies','Companies','▦',''], ['contacts','Contacts','♙',''], ['outreach','Outreach','✉',''], ['templates','Templates','▤',''], ['followups','Follow-ups','◷',''], ['documents','Documents','▧',''], ['partnership_settings','Settings','⚙',''],
  ['wave1','Nigeria Telecom Wave 1','◎',''],
  ['inbox','Inbox','▰',''], ['delivery_events','Delivery Events','✓',''],
  ['posts','Feed Posts','▤','SOCIAL'], ['comments','Comments','☵',''], ['reactions','Reactions','☆',''],
  ['messages','Messages','▰','COMMUNICATION'],
  ['admins','Admins','♟','SYSTEM'], ['roles','Roles & Permissions','⬡',''], ['audit','Audit Logs','▧',''],
];
const sectionInfo: Record<string,[string,string]> = {
  users:['Users','Review accounts, verification and access'], wallets:['Wallets','Monitor customer wallet balances'],
  transactions:['Transactions','Track all wallet activity'], esims:['eSIM Management','Monitor customer eSIMs'],
  kyc:['KYC Verification','Review verification status without exposing sensitive identity numbers'], subscribers:['Email Subscribers','Manage launch and product update subscribers'], campaigns:['Email Campaigns','Monitor marketing campaign delivery'], telecom:['Telecom operations','Live provider and calling health'],
  partnerships:['Partnerships','Manage the telecom outreach pipeline'], marketing:['Marketing','Subscribers and email campaign delivery'],
  companies:['Partnership Companies','Track prospective and active partners'], contacts:['Partnership Contacts','Manage partner contacts'], outreach:['Partnership Outreach','Compose, send and track partnership emails'], templates:['Email Templates','Manage partnership outreach templates'], followups:['Follow-ups','Track upcoming partnership actions'], documents:['Partnership Documents','Review shared partnership materials'], partnership_settings:['Partnership Settings','Configure outreach sender details'], wave1:['Nigeria Telecom Partnerships — Wave 1','Review every personalized draft before any email is sent'], inbox:['Partnership Inbox','Read replies received through Resend'], delivery_events:['Delivery Events','Track delivered, delayed, bounced and failed messages'], posts:['Feed Posts','Moderate social feed posts'], comments:['Comments','Review user comments'], reactions:['Reactions','Monitor feed reactions'], messages:['Messages','Review platform messaging activity'], admins:['Administrators','Review staff accounts'], roles:['Roles & Permissions','Review administrator permission groups'], support:['Live support','Customer conversations, handled by your team'], audit:['Audit logs','Review administrator actions'],
};

async function api(path: string, init?: RequestInit) {
  const response = await fetch(`/api/admin/proxy/${path}`, { ...init, cache: 'no-store' });
  if (response.status === 401) throw new Error('SESSION_EXPIRED');
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = typeof body.detail === 'string' ? body.detail : Array.isArray(body.detail) ? body.detail.map((item:any) => item.msg || 'Invalid field').join('; ') : 'Request failed. Please try again.';
    throw new Error(detail);
  }
  return body;
}
const pretty = (key: string) => key.replaceAll('_',' ').replace(/\b\w/g, letter => letter.toUpperCase());
const display = (value: any, key='') => {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (key.includes('amount') || key.includes('balance') || key.includes('volume') || key.includes('revenue') || key.includes('cost')) {
    const number = Number(value); if (!Number.isNaN(number)) return `₦${number.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`;
  }
  if ((key.includes('date') || key.includes('_at') || key === 'joined') && !Number.isNaN(Date.parse(value))) return new Date(value).toLocaleString();
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
};

function DataTable({ rows, onToggle, actionLabel }: { rows: unknown; onToggle?: (row: AnyRow) => void; actionLabel?: string }) {
  const safeRows: AnyRow[] = Array.isArray(rows) ? rows.filter(row => row && typeof row === 'object') : [];
  const keys = useMemo(() => {
    const preferred = ['name','email','user','company','reference','subject','type','status','balance','amount','active','verified','created_at','joined'];
    const all = Array.from(new Set(safeRows.flatMap(Object.keys))).filter(k => k !== 'id' && !['message','content','body','attachments'].includes(k));
    return [...preferred.filter(k => all.includes(k)), ...all.filter(k => !preferred.includes(k))].slice(0, 7);
  }, [safeRows]);
  if (!safeRows.length) return <div className="empty-state"><b>No records yet</b><span>New activity will appear here automatically.</span></div>;
  return <div className="table-wrap"><table><thead><tr>{keys.map(k => <th key={k}>{pretty(k)}</th>)}{onToggle && <th>Action</th>}</tr></thead>
    <tbody>{safeRows.map((row, index) => <tr key={row.id ?? index}>{keys.map(key => <td key={key}>{['status','active','verified','priority'].includes(key) ? <span className={`status status-${String(row[key]).toLowerCase()}`}>{display(row[key],key)}</span> : display(row[key],key)}</td>)}{onToggle && <td><button className="tiny-button" onClick={() => onToggle(row)}>{actionLabel||(row.active ? 'Deactivate' : 'Activate')}</button></td>}</tr>)}</tbody></table></div>;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [section,setSection] = useState('dashboard'); const [session,setSession] = useState<Session|null>(null);
  const [data,setData] = useState<any>(null); const [loading,setLoading] = useState(true); const [error,setError] = useState('');
  const [menu,setMenu] = useState(false); const [search,setSearch] = useState('');
  const [crm,setCrm] = useState<any>(null);
  const [newMailNotice,setNewMailNotice] = useState('');
  const [unreadMail,setUnreadMail] = useState(0);
  const [unreadSupport,setUnreadSupport] = useState(0), [supportRefresh,setSupportRefresh] = useState(0);
  const loadGeneration=useRef(0), adminMounted=useRef(true);
  const navigationRef=useRef<HTMLElement>(null), menuButtonRef=useRef<HTMLButtonElement>(null);
  const navigate=useCallback((next:string)=>{setSection(next);setSearch('');setMenu(false);window.history.replaceState(null,'',`/admin#${next}`)},[]);
  const expireSession=useCallback(()=>{if(!adminMounted.current)return;setData(null);setCrm(null);setSession(null);setUnreadSupport(0);router.replace('/admin/login')},[router]);
  const refreshSupportSummary=useCallback(async()=>{try{const result=await api('support/summary');if(adminMounted.current)setUnreadSupport(Number(result.unread||0))}catch(reason:any){if(reason.message==='SESSION_EXPIRED')expireSession()}},[expireSession]);

  const load = useCallback(async () => {
    const generation=++loadGeneration.current;
    setLoading(true); setError('');
    try {
      let result:any;
      if (section === 'dashboard') result = await api('overview');
      else if (section === 'support') result = [];
      else if (section === 'telecom') {
        const resources = ['system-health','metrics','calls','providers','numbers','assignments','cdrs','rates','webhook-events','fraud-alerts'];
        const values = await Promise.all(resources.map(p => api(`telecom/${p}`)));
        result = Object.fromEntries(resources.map((key,index)=>[key.replaceAll('-','_'),values[index]]));
      } else if (['subscribers','campaigns'].includes(section)) result = (await api('marketing'))[section];
      else if (['partnerships','companies','contacts','outreach','templates','followups','documents','partnership_settings','wave1','inbox','delivery_events'].includes(section)) {
        const partnership = await api('partnerships');
        const key = section === 'outreach' ? 'emails' : section === 'partnership_settings' ? 'settings' : section === 'wave1' ? 'campaign_members' : section;
        if(generation===loadGeneration.current){setCrm(partnership);setUnreadMail((partnership.inbox||[]).filter((row:AnyRow)=>!row.is_read).length)} result = section === 'partnerships' ? partnership : partnership[key];
      } else if (['posts','comments','reactions','messages'].includes(section)) result = (await api('content'))[section];
      else if (section === 'admins') result = await api(`users?status=staff&search=${encodeURIComponent(search)}`);
      else result = await api(`${section}${['users','kyc','wallets','transactions','esims','audit'].includes(section) ? `?search=${encodeURIComponent(search)}` : ''}`);
      if(generation===loadGeneration.current){setData(result);if(section==='dashboard')setUnreadSupport(Number(result?.metrics?.unread_support||0))}
    } catch (reason:any) { if(generation===loadGeneration.current){if (reason.message === 'SESSION_EXPIRED') expireSession(); else setError(reason.message)} }
    finally { if(generation===loadGeneration.current)setLoading(false); }
  },[section,search,router,expireSession]);

  useEffect(() => { fetch('/api/admin/auth/session').then(async r => { if (!r.ok) throw 0; setSession(await r.json()); }).catch(() => router.replace('/admin/login')); },[router]);
  useEffect(() => { const timer=setTimeout(load, search ? 300 : 0); return () => clearTimeout(timer); },[load,search]);
  useEffect(()=>{adminMounted.current=true;const id=window.location.hash.slice(1);if(sections.some(row=>row[0]===id))setSection(id);return()=>{adminMounted.current=false;loadGeneration.current++}},[]);
  useEffect(()=>{if(!session)return;void refreshSupportSummary();const timer=setInterval(()=>{if(document.visibilityState==='visible')void refreshSupportSummary()},15000);return()=>clearInterval(timer)},[session,refreshSupportSummary]);
  useEffect(()=>{
    if(!menu)return;
    const previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
    navigationRef.current?.querySelector<HTMLButtonElement>('button.active')?.focus();
    const close=(event:KeyboardEvent)=>{
      if(event.key==='Escape'){event.preventDefault();setMenu(false)}
      if(event.key==='Tab'){
        const buttons=Array.from(navigationRef.current?.querySelectorAll<HTMLButtonElement>('button:not([disabled])')||[]).filter(button=>button.offsetParent!==null);
        if(!buttons.length)return;
        if(event.shiftKey&&document.activeElement===buttons[0]){event.preventDefault();buttons.at(-1)?.focus()}
        else if(!event.shiftKey&&document.activeElement===buttons.at(-1)){event.preventDefault();buttons[0].focus()}
      }
    };
    window.addEventListener('keydown',close);
    return()=>{window.removeEventListener('keydown',close);document.body.style.overflow=previousOverflow;menuButtonRef.current?.focus()};
  },[menu]);
  useEffect(() => {
    if(section!=='inbox') return;
    let knownIds = new Set((Array.isArray(data)?data:[]).map((row:AnyRow)=>String(row.id)));
    let initialized = knownIds.size > 0;
    const timer=window.setInterval(async()=>{
      try {
        const inbox=await api('partnerships/inbox');
        const rows=Array.isArray(inbox.results)?inbox.results:[];
        const arrivals=initialized?rows.filter((row:AnyRow)=>!knownIds.has(String(row.id))):[];
        knownIds=new Set(rows.map((row:AnyRow)=>String(row.id)));
        initialized=true;
        if(arrivals.length){
          const latest=arrivals[0];
          setNewMailNotice(`${arrivals.length} new email${arrivals.length===1?'':'s'} received from ${latest.from_email}`);
          document.title=`(${inbox.unread_count}) Wiftco Admin`;
          if(typeof Notification!=='undefined'&&Notification.permission==='granted') new Notification('New Wiftco partnership email',{body:`${latest.from_email}: ${latest.subject||'(No subject)'}`});
        }
        setUnreadMail(Number(inbox.unread_count||0)); setData(rows);
      } catch { /* Keep the current inbox visible during a transient refresh failure. */ }
    },15000);
    return()=>window.clearInterval(timer);
  },[section]);

  async function refreshMailbox() {
    try {
      const partnership = await api('partnerships');
      setCrm(partnership);
      setUnreadMail((partnership.inbox || []).filter((row:AnyRow) => !row.is_read).length);
      setData(partnership.inbox || []);
    } catch (reason:any) {
      if (reason.message === 'SESSION_EXPIRED') router.replace('/admin/login');
      else setNewMailNotice('Mailbox refresh failed. Your open message is still available; try refreshing again.');
    }
  }

  async function logout() { await fetch('/api/admin/auth/logout',{method:'POST'}); router.replace('/admin/login'); router.refresh(); }
  async function toggleUser(row:AnyRow) { await api(`users/${row.id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({is_active:!row.active})}); load(); }

  const title = section === 'dashboard' ? ['Dashboard','Accounts, payments and customer conversations in one place.'] : sectionInfo[section];
  return <main className="admin-shell">
    <aside ref={navigationRef} id="admin-navigation" className={`admin-sidebar ${menu?'open':''}`}>
      <div className="sidebar-brand"><Image src="/wiftco%20icon.png" alt="" width={38} height={38}/><strong>Wiftco<span>Operations workspace</span></strong><button aria-label="Close navigation" onClick={()=>setMenu(false)}>×</button></div>
      <nav>{sections.map(([id,label,icon,group])=><div key={id}>{group&&<small>{group}</small>}<button className={section===id?'active':''} aria-current={section===id?'page':undefined} onClick={()=>navigate(id)}><i><AdminIcon name={id==='dashboard'?'dashboard':id==='support'?'support':id==='users'?'users':id==='wallets'?'wallet':id==='transactions'?'transactions':['inbox','outreach','campaigns'].includes(id)?'mail':id==='kyc'?'shield':'dashboard'}/></i>{label}{id==='support'&&unreadSupport>0&&<span className="mail-badge">{unreadSupport}</span>}{id==='inbox'&&unreadMail>0&&<span className="mail-badge">{unreadMail}</span>}<em>›</em></button></div>)}</nav>
      <div className="workspace-footer"><AdminIcon name="shield"/><span>Wiftco admin workspace</span></div>
    </aside>
    {menu&&<button className="admin-menu-scrim" aria-label="Close navigation" onClick={()=>setMenu(false)}/>}<section className="admin-main">
      <header className="admin-topbar"><button ref={menuButtonRef} className="menu-button" aria-label="Open navigation" aria-controls="admin-navigation" aria-expanded={menu} onClick={()=>setMenu(true)}><AdminIcon name="menu"/></button><div className="global-search"><AdminIcon name="search"/> <input aria-label="Search current section" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search current section…" /></div><button className="admin-support-shortcut" aria-label={`Open live support, ${unreadSupport} unread conversations`} onClick={()=>navigate('support')}><AdminIcon name="support"/><span>Support</span>{unreadSupport>0&&<b>{unreadSupport}</b>}</button><div className="admin-identity"><span><b>{session?.first_name || 'Admin'} {session?.last_name}</b><small>{session?.is_superuser?'Super Admin':'Administrator'}</small></span><div className="avatar">{session?.first_name?.[0] || 'A'}</div><button onClick={logout}>Log out</button></div></header>
      <div className="admin-content"><div className="page-heading"><div><h1>{title?.[0]}</h1><p>{title?.[1]}</p></div><button className="refresh" aria-label="Refresh current section" onClick={()=>section==='support'?(setSupportRefresh(value=>value+1),void refreshSupportSummary()):void load()}><AdminIcon name="refresh"/><span>Refresh</span></button></div>{newMailNotice&&section==='inbox'&&<button className="new-mail-notice" onClick={()=>setNewMailNotice('')}>✉ {newMailNotice}<span>×</span></button>}
        {section==='support'?<SupportInbox search={search} refreshKey={supportRefresh} onSummaryChange={refreshSupportSummary} onSessionExpired={expireSession}/>:loading ? <div className="loading-grid">{[1,2,3,4].map(i=><i key={i}/>)}</div> : error ? <div className="error-panel"><b>Could not load this section</b><span>{error}</span><button onClick={load}>Try again</button></div> : section==='dashboard' ? <Dashboard data={data} firstName={session?.first_name||''} onNavigate={navigate}/> : <Section section={section} data={data} crm={crm} reload={section==='inbox'?refreshMailbox:load} toggleUser={toggleUser}/>}
      </div>
    </section>
  </main>;
}

function Dashboard({data,firstName,onNavigate}:{data:any,firstName:string,onNavigate:(section:string)=>void}) {
  return <DashboardOverview data={data} firstName={firstName} onNavigate={onNavigate} usersTable={<DataTable rows={data?.recent_users||[]}/>} transactionsTable={<DataTable rows={data?.recent_transactions||[]}/>}/>;
}
function PanelTitle({title,subtitle}:{title:string,subtitle?:string}) { return <div className="panel-title"><div><h2>{title}</h2>{subtitle&&<span>{subtitle}</span>}</div></div>; }
function Section({section,data,crm,reload,toggleUser}:{section:string,data:any,crm:any,reload:()=>void,toggleUser:(r:AnyRow)=>void}) {
  if (section==='telecom') return <div className="dashboard-grid"><article className="panel full"><PanelTitle title="System health"/><ObjectCards value={data.system_health}/></article><article className="panel full"><PanelTitle title="Telecom metrics"/><ObjectCards value={data.metrics}/></article>{Object.entries(data).filter(([key])=>!['system_health','metrics'].includes(key)).map(([key,value]:[string,any])=><article className="panel full" key={key}><PanelTitle title={pretty(key)}/><DataTable rows={value?.results||value?.items||(Array.isArray(value)?value:[])}/></article>)}</div>;
  if (section==='partnerships') return <div className="stacked-panels">{Object.entries(data||{}).map(([key,value])=><article className="panel" key={key}><PanelTitle title={pretty(key)}/><DataTable rows={Array.isArray(value)?value:[]}/></article>)}</div>;
  if(section==='wave1') return <CampaignReview rows={data||[]} crm={crm} reload={reload}/>;
  const rows=Array.isArray(data)?data:(data?.results||[]);
  if(section==='campaigns') return <><NewsletterAction reload={reload}/><article className="panel full"><PanelTitle title={`Email Campaigns (${rows.length})`}/><DataTable rows={rows}/></article></>;
  const crmSection=['companies','contacts','outreach','templates','followups','documents','partnership_settings'].includes(section);
  if(section==='inbox') return <CrmMailbox rows={rows} crm={crm} reload={reload}/>;
  return <>{crmSection&&<CrmAction section={section} crm={crm} reload={reload}/>}<article className="panel full"><PanelTitle title={`${pretty(section)} (${data?.count ?? rows.length})`}/><DataTable rows={rows} onToggle={['users','admins'].includes(section)?toggleUser:undefined}/></article></>;
}

function NewsletterAction({reload}:{reload:()=>void}) {
  const [open,setOpen]=useState(false), [busy,setBusy]=useState(false), [notice,setNotice]=useState('');
  const [audience,setAudience]=useState<AnyRow|null>(null), [target,setTarget]=useState('all_users');
  const [subject,setSubject]=useState(''), [body,setBody]=useState(''), [previewText,setPreviewText]=useState(''), [review,setReview]=useState(false);
  const sending=useRef(false);
  useEffect(()=>{let active=true;api('marketing/audience').then(value=>{if(active)setAudience(value)}).catch(()=>{if(active)setNotice('Recipient counts could not be loaded. Refresh before sending.')});return()=>{active=false}},[]);
  async function submit(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();if(sending.current||!audience||!subject.trim()||!body.trim())return;
    if(!review){setReview(true);return}
    const count=Number(audience[target]||0);if(!window.confirm(`Send “${subject}” to approximately ${count} recipients? This cannot be undone.`))return;
    sending.current=true;setBusy(true);setNotice('');
    try{await api('marketing/campaigns',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({subject,preview_text:previewText,body,audience:target,send_now:true})});setNotice('Campaign submitted. Review delivery counts below before attempting another send.');setOpen(false);setBody('');setSubject('');setPreviewText('');reload()}
    catch(error:any){setNotice(`${error.message||'Submission could not be confirmed.'} Check campaign history before sending again.`);reload()}
    finally{sending.current=false;setBusy(false)}
  }
  return <><div className="crm-actions"><div><b>Product updates & announcements</b><span>Email active Wiftco users privately. Unsubscribed addresses are excluded; no recipient list is shared. Use Refresh to check campaign delivery totals.</span></div><button className="primary-button" onClick={()=>{setOpen(true);setReview(false)}}>Compose bulk email</button></div>{notice&&<p role="status">{notice}</p>}{open&&<div className="modal-backdrop"><form className="crm-modal" onSubmit={submit}><header><div><span className="eyebrow">USER ANNOUNCEMENTS</span><h2>{review?'Review announcement':'Compose bulk email'}</h2></div><button type="button" aria-label="Close composer" disabled={busy} onClick={()=>setOpen(false)}>×</button></header>{review?<div className="newsletter-preview"><p><b>Audience:</b> {target==='all_users'?'All active registered users':'Opted-in subscribers'} · approximately {audience?.[target]||0} recipients</p><h2>{subject}</h2><p>{previewText}</p><div style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{body}</div><hr/><small>Wiftco · An unsubscribe link is included in every email.</small></div>:<div className="form-grid"><label className="span-2">Audience<select value={target} onChange={e=>setTarget(e.target.value)}><option value="all_users">All active registered users ({audience?.all_users??'Loading…'})</option><option value="subscribers">Opted-in subscribers ({audience?.subscribers??'Loading…'})</option></select></label><label className="span-2">Subject<input value={subject} onChange={e=>setSubject(e.target.value)} maxLength={180} required/></label><label className="span-2">Preview text<input value={previewText} onChange={e=>setPreviewText(e.target.value)} maxLength={240}/></label><label className="span-2">Email content<textarea value={body} onChange={e=>setBody(e.target.value)} rows={12} maxLength={50000} required placeholder="Announce a new product or update. Paragraph breaks are preserved."/></label></div>}{notice&&<p role="alert">{notice}</p>}<footer><button type="button" className="tiny-button" disabled={busy} onClick={()=>review?setReview(false):setOpen(false)}>{review?'Back to editing':'Cancel'}</button><button className="primary-button" disabled={busy||!audience||!Number(audience[target])||!subject.trim()||!body.trim()}>{busy?'Submitting…':review?'Send announcement':'Preview email'}</button></footer></form></div>}</>;
}

function CrmMailbox({rows,crm,reload}:{rows:AnyRow[],crm:any,reload:()=>void}) {
  const [selected,setSelected]=useState<AnyRow|null>(null); const [tab,setTab]=useState<'inbox'|'sent'>('inbox');
  const [query,setQuery]=useState(''); const [replying,setReplying]=useState(false); const [composing,setComposing]=useState(false);
  const [busy,setBusy]=useState(false); const [notice,setNotice]=useState('');
  const documents:AnyRow[]=crm?.documents||[]; const companies:AnyRow[]=crm?.companies||[]; const contacts:AnyRow[]=crm?.contacts||[];
  const sent:AnyRow[]=(crm?.emails||[]).map((mail:AnyRow)=>({...mail,direction:'sent',is_read:true,from_email:mail.from_email||'Wiftco CRM',to:mail.recipient,received_at:mail.sent_at||mail.created_at}));
  const source=tab==='inbox'?rows:sent;
  const messages=source.filter(row=>[row.from_email,row.to,row.recipient,row.subject,row.company].flat().join(' ').toLowerCase().includes(query.toLowerCase()));
  const attachments=Array.isArray(selected?.attachments)?selected.attachments:[];
  const authorized=documents.filter(d=>d.company==='General'||String(d.company_id)===String(selected?.company_id));
  async function syncInbox(){setBusy(true);setNotice('');try{const result=await api('partnerships/inbox/sync',{method:'POST'});setNotice(`${result.imported} new message${result.imported===1?'':'s'} synced.`);reload();}catch(reason:any){setNotice(reason.message||'Could not sync inbox.');}finally{setBusy(false)}}
  async function openSentEmail(row:AnyRow){
    setSelected({...row,direction:'sent',body_loading:true});
    try{const detail=await api(`partnerships/emails/${row.id}`);setSelected(current=>current?.id===row.id&&current?.direction==='sent'?{...current,...detail,body_loading:false,received_at:detail.sent_at||detail.created_at}:current);}
    catch(error:any){setSelected(current=>current?.id===row.id&&current?.direction==='sent'?{...current,body_loading:false,body_error:error.message||'Could not load this outgoing message. Select it again to retry.'}:current);}
  }
  async function openEmail(row:AnyRow){setReplying(false);setNotice('');if(tab==='sent'){await openSentEmail(row);return;}setSelected(row);if(!row.is_read){try{const updated=await api(`partnerships/inbox/${row.id}/read`,{method:'PATCH'});setSelected(current=>current?.id===row.id?updated:current);reload();}catch{/* Keep the message readable during a transient read-state failure. */}}}
  async function sendReply(event:React.FormEvent<HTMLFormElement>){event.preventDefault();if(!selected)return;setBusy(true);setNotice('');const form=new FormData(event.currentTarget);try{const result=await api(`partnerships/inbox/${selected.id}/reply`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({subject:form.get('subject'),body:form.get('body'),cc:form.get('cc')||'',bcc:form.get('bcc')||'',attachment_ids:form.getAll('attachment_ids')})});if(result.sent!==true&&!['sent','delivered'].includes(result.status))throw new Error('Reply was not accepted for delivery. Check its status before trying again.');setNotice('Reply submitted successfully. Delivery status will update here.');setReplying(false);reload();}catch(error:any){setNotice(error.message||'Reply could not be sent.');reload();}finally{setBusy(false)}}
  async function sendNew(event:React.FormEvent<HTMLFormElement>){event.preventDefault();setBusy(true);setNotice('');const form=new FormData(event.currentTarget);const raw=Object.fromEntries(form.entries()) as AnyRow;try{const result=await api('partnerships/emails',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...raw,attachment_ids:form.getAll('attachment_ids').filter(Boolean),send_now:true,follow_up_at:null})});if(result.sent!==true&&!['sent','delivered'].includes(result.status))throw new Error('Email was not accepted for delivery. Check its status before trying again.');setNotice('Email submitted successfully. Delivery status will update here.');setComposing(false);setTab('sent');setReplying(false);await openSentEmail({id:result.id,status:result.status});reload();}catch(error:any){setNotice(error.message||'Email could not be sent.');reload();}finally{setBusy(false)}}
  return <section className="crm-mailbox">
    <aside className="crm-mail-list"><header><div><h2>Customer Mail</h2><p>Inbox and sent conversations</p></div><button className="crm-compose" onClick={()=>{setNotice('');setComposing(true)}}>✎ <span>Compose</span></button></header>
      <div className="crm-mail-tabs"><button className={tab==='inbox'?'active':''} onClick={()=>{setTab('inbox');setSelected(null)}}>Inbox <b>{rows.filter(r=>!r.is_read).length}</b></button><button className={tab==='sent'?'active':''} onClick={()=>{setTab('sent');setSelected(null)}}>Sent <b>{sent.length}</b></button></div>
      <div className="crm-mail-search"><span>⌕</span><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search name, email or subject"/><button disabled={busy} onClick={syncInbox} title="Sync inbox">↻</button></div>
      <div className="crm-conversations" tabIndex={0} role="region" aria-label="Email conversations">{messages.length?messages.map((mail,index)=>{const unread=tab==='inbox'&&!mail.is_read;return <button key={`${tab}-${mail.id||index}`} className={`${selected?.id===mail.id?'selected':''} ${unread?'unread':''}`} onClick={()=>openEmail(mail)}><span className="mail-avatar">{String(mail.from_email||mail.recipient||mail.company||'M').charAt(0).toUpperCase()}</span><span className="mail-summary"><b>{tab==='inbox'?(mail.from_email||'Unknown sender'):(mail.recipient||mail.company||'Recipient')}</b><strong>{mail.subject||'(No subject)'}</strong><small>{tab==='sent'?`${pretty(mail.status||'draft')} · ${mail.recipient||''}`:mail.body||mail.recipient||pretty(mail.status||'queued')}</small></span><time>{mail.received_at?new Date(mail.received_at).toLocaleDateString(undefined,{month:'short',day:'numeric'}):''}</time>{unread&&<i/>}</button>}):<div className="crm-mail-empty"><span>▱</span><b>No conversations yet</b><p>{query?'Try a different search.':'Compose an email or sync the Resend inbox.'}</p></div>}</div>
    </aside>
    <article className="crm-mail-reader" tabIndex={0} aria-label="Selected email">{selected?<><header><button type="button" className="crm-reader-back tiny-button" onClick={()=>{setSelected(null);setReplying(false)}} aria-label="Back to messages">←</button><div><span className="eyebrow">{tab==='inbox'?'RECEIVED EMAIL':'SENT EMAIL'}</span><h2>{selected.subject||'(No subject)'}</h2><p>{tab==='inbox'?`From ${selected.from_email||'Unknown sender'}`:`To ${selected.recipient||selected.to||'Unknown recipient'}`}</p></div>{tab==='inbox'&&<button className="primary-button" disabled={busy} aria-expanded={replying} onClick={()=>setReplying(value=>!value)}>↩ Reply</button>}</header>{replying&&<form className="reply-form" onSubmit={sendReply}><label>Subject<input name="subject" required defaultValue={String(selected.subject||'').toLowerCase().startsWith('re:')?selected.subject:`Re: ${selected.subject||''}`}/></label><label>Message<textarea name="body" rows={7} required autoFocus placeholder="Write your reply…"/></label><div className="reply-addresses"><label>CC<input name="cc" placeholder="Optional, comma-separated"/></label><label>BCC<input name="bcc" placeholder="Optional, comma-separated"/></label></div><fieldset className="attachment-picker"><legend>Attach CRM documents <small>(optional)</small></legend>{authorized.length?authorized.map(doc=><label key={doc.id}><input type="checkbox" name="attachment_ids" value={doc.id}/><span><b>{doc.title}</b><small>{doc.company} · {doc.type}</small></span></label>):<p>No authorized documents are available.</p>}</fieldset><div className="reply-actions"><button type="button" className="tiny-button" onClick={()=>setReplying(false)}>Cancel</button><button className="primary-button" disabled={busy}>{busy?'Sending…':'Send reply'}</button></div></form>}<div className="crm-reader-meta"><span><b>{tab==='inbox'?'To':'Company'}</b>{tab==='inbox'?(Array.isArray(selected.to)?selected.to.join(', '):selected.to||'partnerships@wiftco.com'):selected.company||'—'}</span><span><b>Date</b>{display(selected.received_at||selected.created_at,'received_at')}</span><span><b>Status</b>{pretty(selected.status||'received')}</span></div><EmailBody key={`${tab}-${selected.id}`} body={selected.body_loading?'Loading outgoing message…':selected.body_error||selected.body||'This message has no stored content.'}/>{selected.failure_reason&&<div className="form-error" role="alert">Delivery issue: {selected.failure_reason}</div>}{attachments.length>0&&<div className="inbox-attachments"><span>Attachments</span>{attachments.map((item:AnyRow,index:number)=><div key={item.id||index}>▧ {item.filename||item.title||`Attachment ${index+1}`}</div>)}</div>}{notice&&<div className={notice.includes('successfully')?'form-success':'form-error'}>{notice}</div>}</>:<div className="crm-reader-empty"><span>✉</span><b>Select a conversation</b><p>Messages and replies will appear here.</p>{notice&&<div className={notice.includes('successfully')?'form-success':'form-error'} role="status">{notice}</div>}</div>}</article>
    {composing&&<div className="modal-backdrop" onMouseDown={()=>setComposing(false)}><form className="crm-modal" onSubmit={sendNew} onMouseDown={event=>event.stopPropagation()}><header><div><span className="eyebrow">CRM MAIL</span><h2>Compose email</h2></div><button type="button" onClick={()=>setComposing(false)}>×</button></header><CrmFields section="outreach" companies={companies} contacts={contacts} documents={documents} settings={crm?.settings?.[0]} directRecipientEnabled={crm?.direct_recipient_enabled===true}/>{notice&&<div className="form-error" role="alert">{notice}</div>}<footer><button type="button" className="tiny-button" onClick={()=>setComposing(false)}>Cancel</button><button className="primary-button" disabled={busy}>{busy?'Sending…':'Send email'}</button></footer></form></div>}
  </section>;
}
function ObjectCards({value}:{value:any}) { const entries=Object.entries(value?.metrics||value||{}).filter(([,v])=>['string','number','boolean'].includes(typeof v)); return <div className="object-cards">{entries.map(([key,val])=><div key={key}><span>{pretty(key)}</span><b>{display(val,key)}</b></div>)}</div>; }

function CrmAction({section,crm,reload}:{section:string,crm:any,reload:()=>void}) {
  const [open,setOpen]=useState(false); const [busy,setBusy]=useState(false); const [notice,setNotice]=useState('');
  const companies=crm?.companies||[]; const contacts=crm?.contacts||[]; const documents=crm?.documents||[];
  const labels:Record<string,string>={companies:'Add company',contacts:'Add contact',outreach:'Compose email',templates:'New template',followups:'Schedule follow-up',documents:'Upload document',partnership_settings:'Edit settings'};
  async function submit(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault(); setBusy(true); setNotice(''); const form=new FormData(event.currentTarget); const raw=Object.fromEntries(form.entries()) as AnyRow;
    let path=`partnerships/${section}`; let method='POST'; let body:AnyRow={...raw};
    if(section==='companies') body={...raw,priority:'medium'};
    if(section==='contacts') body={...raw,primary_contact:form.has('primary_contact')};
    if(section==='templates') body={...raw,is_active:true};
    if(section==='outreach'){path='partnerships/emails';body={...raw,attachment_ids:form.getAll('attachment_ids').filter(Boolean),send_now:true,follow_up_at:raw.follow_up_at||null};}
    if(section==='partnership_settings'){path='partnerships/settings';method='PATCH';}
    try{if(section==='documents'){const file=form.get('document') as File|null;if(!file||file.size===0)throw new Error('Select a document to upload.');const authorization=await api('partnerships/documents/upload-token',{method:'POST'});if(file.size>authorization.max_bytes)throw new Error('Document exceeds the 10 MB limit.');const response=await fetch(authorization.upload_url,{method:'POST',headers:{'X-Wiftco-Upload-Token':authorization.upload_token},body:form});const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.detail||'Document upload failed.');}else {if(section==='outreach'&&!window.confirm('Send this email now?')){setBusy(false);return;}const result=await api(path,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});if(section==='outreach'&&result.sent!==true&&!['sent','delivered'].includes(result.status))throw new Error('The email was not accepted for delivery. Check its outgoing status before retrying.');}setNotice(section==='outreach'?'Email and selected attachments were accepted for delivery.':'Saved successfully.');setOpen(false);reload();}
    catch(reason:any){setNotice(reason.message||'Could not save.');if(section==='outreach')reload();}finally{setBusy(false);}
  }
  return <div className="crm-actions"><div><b>CRM actions</b><span>Create records and communicate without leaving Wiftco Admin.</span></div><button className="primary-button" onClick={()=>setOpen(true)}>＋ {labels[section]}</button>{notice&&<small>{notice}</small>}
    {open&&<div className="modal-backdrop" onMouseDown={()=>setOpen(false)}><form className="crm-modal" onSubmit={submit} onMouseDown={e=>e.stopPropagation()}><header><div><span className="eyebrow">PARTNERSHIP CRM</span><h2>{labels[section]}</h2></div><button type="button" onClick={()=>setOpen(false)}>×</button></header><CrmFields section={section} companies={companies} contacts={contacts} documents={documents} settings={crm?.settings?.[0]} directRecipientEnabled={crm?.direct_recipient_enabled===true}/>{notice&&<p role="alert" className="form-notice">{notice}</p>}<footer><button type="button" className="tiny-button" onClick={()=>setOpen(false)}>Cancel</button><button className="primary-button" disabled={busy}>{busy?'Sending…':section==='outreach'?'Send email':'Save'}</button></footer></form></div>}
  </div>;
}

function CrmFields({section,companies,contacts,documents,settings,directRecipientEnabled=false}:{section:string,companies:AnyRow[],contacts:AnyRow[],documents:AnyRow[],settings:any,directRecipientEnabled?:boolean}) {
  const companySelect=<label>Company<select name="company_id" required defaultValue=""><option value="" disabled>Select company</option>{companies.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>;
  if(section==='companies') return <div className="form-grid"><label>Company name<input name="company_name" required/></label><label>Country<input name="country" required/></label><label>Company type<select name="company_type" required><option value="mno">Mobile Network Operator</option><option value="mvno">MVNO</option><option value="voip">VoIP Provider</option><option value="cpaas">CPaaS</option><option value="esim">eSIM Provider</option><option value="payment">Payment Provider</option></select></label><label>Interest<select name="partnership_interest"><option value="multiple">Multiple</option><option value="virtual_numbers">Virtual numbers</option><option value="pstn">PSTN calling</option><option value="esim">eSIM</option><option value="sms">SMS</option><option value="payments">Payments</option></select></label><label className="span-2">Website<input name="website" type="url"/></label><label className="span-2">Notes<textarea name="notes"/></label></div>;
  if(section==='contacts') return <div className="form-grid">{companySelect}<label>First name<input name="first_name" required/></label><label>Last name<input name="last_name"/></label><label>Email<input name="email" type="email" required/></label><label>Job title<input name="job_title"/></label><label>Department<input name="department"/></label><label className="check"><input name="primary_contact" type="checkbox"/> Primary contact</label></div>;
  if(section==='outreach') return <OutreachFields companies={companies} contacts={contacts} documents={documents} manualEnabled={directRecipientEnabled}/>;
  if(section==='templates') return <div className="form-grid"><label>Name<input name="name" required/></label><label>Subject<input name="subject" required/></label><label className="span-2">Template body<textarea name="html_body" rows={9} required/></label></div>;
  if(section==='followups') return <div className="form-grid">{companySelect}<label>Contact<select name="contact_id"><option value="">No contact</option>{contacts.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Due date<input name="due_at" type="datetime-local" required/></label><label className="span-2">Note<textarea name="note"/></label></div>;
  if(section==='documents') return <div className="form-grid"><label>Title<input name="title" required/></label><label>Document type<select name="document_type"><option value="company_profile">Company profile</option><option value="architecture">Architecture overview</option><option value="proposal">Partnership proposal</option><option value="capability">Capability sheet</option><option value="nda">NDA</option><option value="api_requirements">API requirements</option><option value="meeting_notes">Meeting notes</option><option value="other">Other</option></select></label><label>Company<select name="company_id"><option value="">General document</option>{companies.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>File<input name="document" type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" required/></label></div>;
  return <div className="form-grid"><label>Sender name<input name="sender_name" defaultValue={settings?.sender_name||'Wiftco Partnerships'} required/></label><label>Sender title<input name="sender_title" defaultValue={settings?.sender_title||'Partnerships Team'} required/></label><label>Reply-to address<input name="reply_to" type="email" defaultValue={settings?.reply_to||''}/></label><label>Website<input name="website" type="url" defaultValue={settings?.website||'https://www.wiftco.com'} required/></label><label className="span-2">Company address<input name="company_address" defaultValue={settings?.company_address||''}/></label></div>;
}

function CampaignReview({rows,crm,reload}:{rows:AnyRow[],crm:any,reload:()=>void}) {
  const [selected,setSelected]=useState<AnyRow|null>(null); const [message,setMessage]=useState(''); const [busy,setBusy]=useState(false);
  async function action(name:string, extra:AnyRow={}){if(!selected)return;setBusy(true);setMessage('');try{await api(`partnerships/campaign-members/${selected.id}/action`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:name,...extra})});setMessage(name==='send'?'Partnership email accepted by Resend.':'Action completed.');if(name==='attach_deck')setSelected({...selected,deck_ready:true,attachments:['Wiftco Telecom Partnership Technical Capability Deck']});if(name==='save_draft')setSelected({...selected,workflow:'admin_review'});if(name==='send_test')setSelected({...selected,workflow:'test_sent'});if(name==='approve')setSelected({...selected,workflow:'ready_to_send'});reload();if(name==='send')setSelected(null);}catch(e:any){setMessage(e.message);}finally{setBusy(false)}}
  return <><div className="campaign-warning"><b>Human approval required</b><span>No Wave 1 email is sent automatically. The partnership deck, test email and explicit recipient confirmation are mandatory.</span></div><article className="panel full"><PanelTitle title={`Wave 1 outreach (${rows.length})`}/><DataTable rows={rows} onToggle={setSelected} actionLabel="Open draft"/></article>{selected&&<div className="modal-backdrop" onMouseDown={()=>setSelected(null)}><section className="crm-modal campaign-review" onMouseDown={e=>e.stopPropagation()}><header><div><span className="eyebrow">ADMIN REVIEW</span><h2>{selected.company}</h2></div><button onClick={()=>setSelected(null)}>×</button></header><div className="review-meta"><span><b>Recipient</b>{selected.recipient}</span><span><b>From</b>{selected.from_email}</span><span><b>Reply-to</b>partnerships@wiftco.com</span><span><b>Subject</b>{selected.subject}</span><span><b>Attachments</b>{selected.attachments?.join(', ')||'Partnership deck required before sending'}</span><span><b>Workflow</b>{pretty(selected.workflow)}</span></div><iframe title="Rendered partnership email" sandbox="" srcDoc={selected.rendered_email}/>{!selected.deck_ready&&<label className="deck-select">Campaign deck<select defaultValue="" onChange={e=>e.target.value&&action('attach_deck',{document_id:e.target.value})}><option value="" disabled>Select uploaded deck</option>{(crm?.documents||[]).map((d:AnyRow)=><option key={d.id} value={d.id}>{d.title}</option>)}</select></label>}<div className="review-actions"><button className="tiny-button" disabled={busy} onClick={()=>action('save_draft')}>Save Draft</button><button className="tiny-button" disabled={busy||!selected.deck_ready} onClick={()=>action('send_test',{test_recipient:selected.owner})}>Send Test</button><button className="tiny-button" disabled={busy||selected.workflow!=='test_sent'} onClick={()=>action('approve')}>Approve Draft</button><button className="primary-button" disabled={busy||selected.workflow!=='ready_to_send'} onClick={()=>{if(window.confirm(`Send this partnership email to ${selected.recipient}? This cannot be undone.`))action('send',{confirmation_recipient:selected.recipient})}}>Send Partnership Email</button></div>{message&&<div className="form-error">{message}</div>}</section></div>}</>;
}
