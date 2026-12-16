'use client';

import {useEffect, useRef, useState} from 'react';
import AdminIcon from './AdminIcon';

type Message = {id:number; body:string; is_staff_reply:boolean; created_at:string};
type Thread = {id:number; reference:string; subject:string; user:string; status:string; updated_at:string; unread_count:number; latest_message:string};
type Conversation = Thread & {messages:Message[]; has_more:boolean; next_before_id:number|null};
class SupportError extends Error {constructor(message:string, public status:number){super(message)}}
async function request(path:string, init?:RequestInit) {
  const controller = new AbortController();
  const timer = setTimeout(()=>controller.abort(),20000);
  try {
    const response = await fetch(`/api/admin/proxy/support${path ? `/${path}` : ''}`,{...init,cache:'no-store',signal:controller.signal});
    const body = await response.json().catch(()=>({}));
    if(!response.ok) throw new SupportError(response.status===401?'Your session expired. Sign in again.':typeof body.detail==='string'?body.detail:'Unable to load support. Please try again.',response.status);
    return body;
  } finally {clearTimeout(timer)}
}
const label=(status:string)=>status==='in_progress'?'In progress':status==='resolved'?'Resolved':'Open';
const date=(value:string)=>Number.isNaN(Date.parse(value))?'':new Date(value).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
const merge=(first:Message[],second:Message[])=>Array.from(new Map([...first,...second].map(row=>[row.id,row])).values()).sort((a,b)=>a.id-b.id);

export default function SupportInbox({search='',refreshKey=0,onSummaryChange,onSessionExpired}:{search?:string;refreshKey?:number;onSummaryChange?:()=>void;onSessionExpired?:()=>void}) {
  const [threads,setThreads]=useState<Thread[]>([]), [reference,setReference]=useState('');
  const [conversation,setConversation]=useState<Conversation|null>(null), [draft,setDraft]=useState('');
  const [filter,setFilter]=useState('all'),[query,setQuery]=useState('');
  const [error,setError]=useState(''),[inboxError,setInboxError]=useState('');
  const [loading,setLoading]=useState(true),[reading,setReading]=useState(false),[busy,setBusy]=useState(false);
  const [updated,setUpdated]=useState<Date|null>(null);
  const current=useRef(''), generation=useRef(0), readVersion=useRef(0), busyRef=useRef(false), alive=useRef(true);
  const earlier=useRef(false), drafts=useRef<Record<string,string>>({}), bottom=useRef(true), log=useRef<HTMLDivElement>(null);
  const callbacks=useRef({onSummaryChange,onSessionExpired});callbacks.current={onSummaryChange,onSessionExpired};
  function failure(reason:unknown, inbox=false) {
    const expired=reason instanceof SupportError && (reason.status===401||reason.status===403);
    const message=reason instanceof Error?reason.message:'Unable to refresh. Please try again.';
    if(expired){generation.current++;current.current='';drafts.current={};setThreads([]);setConversation(null);setReference('');setDraft('');callbacks.current.onSessionExpired?.()}
    (inbox?setInboxError:setError)(message);
  }
  useEffect(()=>{alive.current=true;return()=>{alive.current=false;generation.current++;drafts.current={}}},[]);
  useEffect(()=>{
    let disposed=false,running=false;
    async function refresh(){
      if(running||document.visibilityState==='hidden')return;
      running=true;
      try{const result=await request('');if(!disposed){setThreads(Array.isArray(result)?result:[]);setInboxError('');setUpdated(new Date())}}
      catch(reason){if(!disposed)failure(reason,true)}
      finally{running=false;if(!disposed)setLoading(false)}
    }
    void refresh();const timer=setInterval(refresh,5000);
    document.addEventListener('visibilitychange',refresh);
    return()=>{disposed=true;clearInterval(timer);document.removeEventListener('visibilitychange',refresh)};
  },[refreshKey]);
  useEffect(()=>{
    if(!reference)return;
    const selected=generation.current;
    let disposed=false,running=false;
    async function refresh(){
      if(running||busyRef.current||document.visibilityState==='hidden')return;
      running=true;const version=readVersion.current;
      try{
        const result:Conversation=await request(`${encodeURIComponent(reference)}/messages`);
        if(!disposed&&selected===generation.current&&version===readVersion.current){
          setConversation(previous=>earlier.current&&previous?{...result,messages:merge(previous.messages,result.messages),has_more:previous.has_more,next_before_id:previous.next_before_id}:result);
          setThreads(rows=>rows.map(row=>row.reference===reference?{...row,unread_count:0}:row));setError('');callbacks.current.onSummaryChange?.();
        }
      }catch(reason){if(!disposed&&selected===generation.current)failure(reason)}
      finally{running=false;if(!disposed&&selected===generation.current)setReading(false)}
    }
    void refresh();const timer=setInterval(refresh,5000);document.addEventListener('visibilitychange',refresh);
    return()=>{disposed=true;clearInterval(timer);document.removeEventListener('visibilitychange',refresh)};
  },[reference,refreshKey]);
  useEffect(()=>{if(bottom.current&&log.current)log.current.scrollTop=log.current.scrollHeight},[conversation?.messages.length]);
  function select(row:Thread){if(busyRef.current||row.reference===reference)return;generation.current++;readVersion.current++;current.current=row.reference;earlier.current=false;bottom.current=true;setReference(row.reference);setConversation(null);setDraft(drafts.current[row.reference]||'');setError('');setReading(true)}
  async function reply(event:React.FormEvent){
    event.preventDefault();if(!draft.trim()||busyRef.current||!conversation)return;
    busyRef.current=true;readVersion.current++;setBusy(true);setError('');const selected=generation.current,target=reference;
    try{
      const result=await request(`${encodeURIComponent(target)}/messages`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:draft.trim()})});
      if(alive.current&&selected===generation.current){setConversation(previous=>earlier.current&&previous?{...result,messages:merge(previous.messages,result.messages),has_more:previous.has_more,next_before_id:previous.next_before_id}:result);setDraft('');drafts.current[target]='';bottom.current=true;setThreads(rows=>rows.map(row=>row.reference===target?{...row,status:result.status,unread_count:0,latest_message:result.messages.at(-1)?.body||row.latest_message}:row));callbacks.current.onSummaryChange?.()}
    }catch(reason){if(alive.current&&selected===generation.current){if(reason instanceof SupportError)failure(reason);else setError('Reply not confirmed. Refresh this conversation before trying again.')}}
    finally{busyRef.current=false;if(alive.current)setBusy(false)}
  }
  async function status(next:string){
    if(!conversation||busyRef.current)return;busyRef.current=true;setBusy(true);setError('');readVersion.current++;const selected=generation.current;
    try{await request(String(conversation.id),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:next})});if(alive.current&&selected===generation.current){setConversation(row=>row?{...row,status:next}:null);setThreads(rows=>rows.map(row=>row.reference===reference?{...row,status:next}:row));callbacks.current.onSummaryChange?.()}}
    catch(reason){if(alive.current&&selected===generation.current)failure(reason)}finally{busyRef.current=false;if(alive.current)setBusy(false)}
  }
  async function loadEarlier(){
    if(!conversation?.next_before_id||busyRef.current)return;busyRef.current=true;setBusy(true);readVersion.current++;const selected=generation.current;
    try{const result=await request(`${encodeURIComponent(reference)}/messages?before_id=${conversation.next_before_id}`);if(alive.current&&selected===generation.current){earlier.current=true;bottom.current=false;setConversation(previous=>previous?{...previous,messages:merge(result.messages,previous.messages),has_more:result.has_more,next_before_id:result.next_before_id}:result);requestAnimationFrame(()=>{if(log.current)log.current.scrollTop=0})}}
    catch(reason){if(alive.current&&selected===generation.current)failure(reason)}finally{busyRef.current=false;if(alive.current)setBusy(false)}
  }
  const needles=[search,query].map(value=>value.trim().toLowerCase()).filter(Boolean);
  const needle=needles.join(' ');
  const filtered=threads.filter(row=>(filter==='all'||(filter==='unread'?row.unread_count>0:row.status===filter))&&needles.every(value=>`${row.user} ${row.subject} ${row.latest_message}`.toLowerCase().includes(value)));
  return <section className="support-workspace" aria-label="Live customer support">
    <div className="support-intro"><div><span className="eyebrow">CUSTOMER CARE</span><h2>A conversation, not a ticket number.</h2><p>Read customer messages and reply directly to their Wiftco app.</p></div><span className="support-refresh-state"><i/>{inboxError?'Refresh interrupted · retrying':updated?'Refreshes every 5 seconds':'Connecting to inbox…'}</span></div>
    {inboxError&&<p className="form-error" role="alert">{inboxError}</p>}
    <div className={`support-inbox ${reference?'has-selection':''}`}>
      <aside className="support-threads"><header><div><h3>Conversations</h3><span>{threads.filter(row=>row.unread_count>0).length} unread in this list</span></div><b>{threads.length}</b></header>
        <label className="support-search"><AdminIcon name="search"/><input aria-label="Search support conversations" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Find a customer or conversation"/></label>
        <label className="support-filter">Show<select value={filter} onChange={event=>setFilter(event.target.value)}><option value="all">All conversations</option><option value="unread">Unread</option><option value="open">Open</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option></select></label>
        <div className="support-thread-list" aria-label="Customer conversations">{loading?<p className="support-list-state" role="status">Loading conversations…</p>:filtered.length?filtered.map(row=><button key={row.reference} disabled={busy} aria-pressed={reference===row.reference} className={reference===row.reference?'selected':''} onClick={()=>select(row)}><span className="support-person-icon">{(row.user||'C')[0].toUpperCase()}</span><span className="support-thread-copy"><strong>{row.subject}</strong><small>{row.user}</small><span>{row.latest_message||'Open conversation'}</span><em className={`status status-${row.status}`}>{label(row.status)}</em></span>{row.unread_count>0&&<b className="support-unread" aria-label={`${row.unread_count} unread messages`}>{row.unread_count}</b>}</button>):<div className="support-list-state"><AdminIcon name="support"/><b>{needle||filter!=='all'?'No matching conversations':'Your inbox is clear'}</b><p>Customer requests from Account → Contact us → Live support appear here.</p></div>}</div>
      </aside>
      <article className="support-conversation">{!reference?<div className="support-empty"><span><AdminIcon name="support"/></span><h3>Be there when customers need you.</h3><p>Select a conversation to see its history and reply as Wiftco support.</p><small>Replies are visible only to the customer and authorized staff.</small></div>:<>
        <header><button type="button" className="support-back tiny-button" aria-label="Back to support conversations" onClick={()=>{if(!busyRef.current){generation.current++;current.current='';setReference('');setConversation(null);setDraft('')}}}><AdminIcon name="back"/></button><div><h3>{conversation?.subject||'Loading conversation…'}</h3><p>{conversation?.user||threads.find(row=>row.reference===reference)?.user}</p><span className={`status status-${conversation?.status||'open'}`}>{label(conversation?.status||'open')}</span></div>{conversation&&<button className="tiny-button" disabled={busy} onClick={()=>status(conversation.status==='resolved'?'open':'resolved')}><AdminIcon name={conversation.status==='resolved'?'refresh':'check'}/>{conversation.status==='resolved'?'Reopen':'Resolve'}</button>}</header>
        {error&&<p className="form-error" role="alert">{error}</p>}
        <div ref={log} className="support-messages" role="log" aria-label="Conversation messages" aria-live="polite" aria-relevant="additions" onScroll={()=>{if(log.current)bottom.current=log.current.scrollHeight-log.current.scrollTop-log.current.clientHeight<80}}>
          {reading&&!conversation&&<p role="status">Loading conversation…</p>}{conversation?.has_more&&<button className="tiny-button support-earlier" disabled={busy} onClick={loadEarlier}>Load earlier messages</button>}
          {conversation?.messages.map(message=><div key={message.id} className={`support-bubble ${message.is_staff_reply?'staff':'customer'}`}><b>{message.is_staff_reply?'Wiftco support':'Customer'}</b><p>{message.body}</p><time dateTime={message.created_at}>{date(message.created_at)}</time></div>)}
        </div>
        <form onSubmit={reply}><label htmlFor="support-reply">Reply as Wiftco support</label><textarea id="support-reply" value={draft} onChange={event=>{setDraft(event.target.value);drafts.current[reference]=event.target.value}} maxLength={5000} rows={3} required disabled={busy||!conversation} placeholder="Write a helpful reply…"/><footer><small>{draft.length}/5000 · Sent to the customer’s app</small><button className="primary-button" disabled={busy||!conversation||!draft.trim()}><AdminIcon name="send"/>{busy?'Working…':'Send reply'}</button></footer></form>
      </>}</article>
    </div>
  </section>;
}
