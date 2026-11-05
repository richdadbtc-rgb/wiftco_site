'use client';

import { useEffect, useState } from 'react';

type Row = Record<string, any>;
const states = ['pending', 'verified', 'failed', 'review_required', 'provider_unavailable'];
const label = (value: string) => value.replaceAll('_', ' ');
const date = (value: string | null) => value ? new Date(value).toLocaleString() : '—';
async function request(path: string, init?: RequestInit) {
  const response = await fetch(`/api/admin/proxy/kyc/${path}`, {...init, cache: 'no-store'});
  const body = await response.json();
  if (!response.ok) throw new Error(typeof body.detail === 'string' ? body.detail : 'KYC request could not be completed.');
  return body;
}

export default function KycManagement({search, isSuperuser, refreshKey}: {search: string; isSuperuser: boolean; refreshKey: number}) {
  const [overview, setOverview] = useState<Row | null>(null);
  const [list, setList] = useState<Row>({results: [], count: 0});
  const [status, setStatus] = useState('');
  const [method, setMethod] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Row | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {setPage(1);}, [search, status, method]);
  useEffect(() => {
    if (!isSuperuser) return;
    let active = true;
    setBusy(true); setError('');
    const params = new URLSearchParams({search, status, method, page: String(page)});
    Promise.all([request('overview'), request(`requests?${params}`)])
      .then(([summary, rows]) => {if (active) {setOverview(summary); setList(rows);}})
      .catch(reason => {if (active) setError(reason.message);})
      .finally(() => {if (active) setBusy(false);});
    return () => {active = false;};
  }, [search, status, method, page, isSuperuser, revision, refreshKey]);
  async function open(id: string) {
    setBusy(true); setError(''); setSelected(null);
    try {setSelected(await request(`requests/${id}`));}
    catch (reason: any) {setError(reason.message);}
    finally {setBusy(false);}
  }
  async function review(approve: boolean) {
    if (!selected || busy) return;
    if (!window.confirm(`${approve ? 'Approve' : 'Reject'} this review-required identity check for ${selected.customer}? Your decision will be audited.`)) return;
    setBusy(true); setError('');
    try {
      setSelected(await request(`requests/${selected.id}/review`, {
        method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({approve}),
      }));
      setRevision(value => value + 1);
    } catch (reason: any) {setError(reason.message);}
    finally {setBusy(false);}
  }
  if (!isSuperuser) return <article className="panel"><h2>Restricted KYC management</h2><p>An active super administrator account is required to inspect identity checks or review cases.</p></article>;
  return <div className="stacked-panels" aria-busy={busy}>
    {error && <div className="error-panel" role="alert"><span>{error}</span><button disabled={busy} onClick={() => setRevision(value => value + 1)}>Refresh records</button></div>}
    {busy && <p role="status">Loading KYC records…</p>}
    {overview && <>
      <div className="metric-grid">{Object.entries(overview.profiles).map(([key, value]) => <article className="metric-card" key={key}><div><span>{label(key)} profiles</span><strong>{String(value)}</strong></div></article>)}
        {['review_required', 'provider_unavailable'].map(key => <article className="metric-card" key={key}><div><span>{label(key)} attempts</span><strong>{overview.attempts[key]}</strong></div></article>)}
      </div>
      <article className="panel">{overview.sandbox_enabled && <p role="status"><b>SANDBOX ONLY</b> — synthetic test results never change billing eligibility.</p>}<p>Production verification: <b>{overview.production_enabled ? 'Enabled' : 'Disabled'}</b> · Consent approved: <b>{overview.consent_approved ? 'Yes' : 'No'}</b></p><p>Account verification status includes legacy decisions. Attempt counts describe the new Prembly workflow.</p></article>
    </>}
    <article className="panel">
      <div className="panel-title"><h2>Verification requests ({list.count})</h2></div>
      <div className="form-grid">
        <label>Status<select value={status} onChange={event => setStatus(event.target.value)}><option value="">All statuses</option>{states.map(value => <option key={value} value={value}>{label(value)}</option>)}</select></label>
        <label>Method<select value={method} onChange={event => setMethod(event.target.value)}><option value="">All methods</option><option value="nin">NIN</option><option value="bvn">BVN</option></select></label>
      </div>
      <div className="table-wrap"><table><thead><tr>{['Customer', 'Method', 'Masked identifier', 'Provider', 'Status', 'Submitted', 'Details'].map(value => <th key={value}>{value}</th>)}</tr></thead>
        <tbody>{list.results.map((row: Row) => <tr key={row.id}><td>{row.customer}<br/><small>{row.email} · {row.wift_id}</small></td><td>{row.type.toUpperCase()}</td><td>{row.masked_identifier}</td><td>{row.provider}</td><td><span className={`status status-${row.status}`}>{label(row.status)}</span></td><td>{date(row.created_at)}</td><td><button className="tiny-button" disabled={busy} onClick={() => open(row.id)}>View</button></td></tr>)}</tbody>
      </table></div>
      {!list.results.length && !busy && <p>No matching verification requests.</p>}
      <div className="panel-title"><button className="tiny-button" disabled={busy || page === 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page} of {Math.max(1, Math.ceil(list.count / 25))}</span><button className="tiny-button" disabled={busy || page * 25 >= list.count} onClick={() => setPage(page + 1)}>Next</button></div>
    </article>
    {selected && <article className="panel" aria-label="Verification details">
      <div className="panel-title"><h2>{selected.customer} · {selected.type.toUpperCase()}</h2><button className="tiny-button" onClick={() => setSelected(null)}>Close details</button></div>
      <p>{selected.email} · {selected.wift_id} · {selected.masked_identifier}</p>
      <p>Account status: {label(selected.account_kyc_status)} · Provider result: {label(selected.status)} {selected.failure_category && `(${label(selected.failure_category)})`}</p>
      <p>Consent: {selected.consent.accepted ? 'Accepted' : 'Not accepted'} · {selected.consent.version} · {date(selected.consent.accepted_at)}</p>
      <p>Provider attempted: {date(selected.provider_attempted_at)} · Estimated cost: ₦{Number(selected.estimated_provider_cost).toFixed(2)}</p>
      <div className="snapshot">{Object.entries(selected.matches).map(([key, value]) => <div key={key}><b>{value === null ? 'Unknown' : value ? 'Match' : 'Mismatch'}</b><span>{label(key)}</span></div>)}</div>
      <p>Reviewer: {selected.reviewed_by || '—'} · {date(selected.reviewed_at)}</p>
      {selected.status === 'review_required' && <div className="panel-title"><button className="tiny-button" disabled={busy || !selected.approval_eligible} onClick={() => review(true)}>Approve review case</button><button className="tiny-button" disabled={busy} onClick={() => review(false)}>Reject review case</button></div>}
      {selected.status === 'review_required' && !selected.approval_eligible && <p>Approval is blocked until a confirmed provider result is available. This case may be rejected.</p>}
      <h3>Audit history</h3><ul>{selected.audit.map((event: Row) => <li key={event.id}>{date(event.created_at)} · {label(event.event)} · {label(event.from_status || 'created')} → {label(event.to_status || 'pending')} · Actor {event.actor_id ?? 'system'}</li>)}</ul>
    </article>}
    {overview && <article className="panel"><h2>Operational monitoring · last 30 recorded days</h2><p>Costs are estimates of reserved provider attempts, not settled invoices.</p><div className="table-wrap"><table><thead><tr>{['Day', 'Provider attempts', 'Estimated cost (₦)', 'Duplicates', 'Outages', 'Rate limits', 'Budget blocks', 'Authentication failures'].map(value => <th key={value}>{value}</th>)}</tr></thead><tbody>{overview.usage.map((row: Row) => <tr key={row.date}><td>{row.date}</td><td>{row.provider_attempts}</td><td>{Number(row.estimated_spend).toFixed(2)}</td><td>{row.duplicate_requests}</td><td>{row.provider_outages}</td><td>{row.rate_limit_violations}</td><td>{row.budget_blocks}</td><td>{row.authentication_failures}</td></tr>)}</tbody></table></div>{!overview.usage.length && <p>No provider usage recorded.</p>}</article>}
  </div>;
}
