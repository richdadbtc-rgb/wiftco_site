'use client';

import {useState} from 'react';

type Row = Record<string, any>;

export default function OutreachFields({companies, contacts, documents, manualEnabled = false}: {
  companies: Row[]; contacts: Row[]; documents: Row[]; manualEnabled?: boolean;
}) {
  const [mode, setMode] = useState(manualEnabled ? 'manual' : 'saved');
  const [companyId, setCompanyId] = useState('');
  const manual = manualEnabled && mode === 'manual';
  const company = companies.find(row => String(row.id) === companyId);
  const availableContacts = company ? contacts.filter(row =>
    row.company_id ? String(row.company_id) === companyId : row.company === company.name) : [];
  const availableDocuments = documents.filter(row => row.company === 'General' ||
    (!manual && company && (row.company_id ? String(row.company_id) === companyId : row.company === company.name)));

  return <div className="form-grid">
    <label className="span-2">Recipient type
      <select value={manual ? 'manual' : 'saved'} onChange={event => {setMode(event.target.value); setCompanyId('');}}>
        {manualEnabled && <option value="manual">Enter an email address</option>}
        <option value="saved">Choose a saved partner</option>
      </select>
    </label>
    {manual ? <label className="span-2">To
      <input name="recipient" type="email" required maxLength={254} autoComplete="email" placeholder="name@company.com"/>
      <small>No saved partner is required.</small>
    </label> : <>
      <label>Partner company<select name="company_id" required value={companyId} onChange={event => setCompanyId(event.target.value)}>
        <option value="" disabled>Select company</option>
        {companies.map(row => <option key={row.id} value={row.id}>{row.name}</option>)}
      </select></label>
      <label>Contact<select name="contact_id" required defaultValue="" key={companyId} disabled={!companyId}>
        <option value="" disabled>{companyId ? 'Select contact' : 'Select a company first'}</option>
        {availableContacts.map(row => <option key={row.id} value={row.id} disabled={!row.email}>{row.name} — {row.email || 'No email address'}</option>)}
      </select></label>
      {companyId && !availableContacts.some(row => row.email) && <p className="span-2" role="status">This partner has no contact email. Add a contact or choose “Enter an email address”.</p>}
    </>}
    <label className="span-2">Subject<input name="subject" required maxLength={220} placeholder="Email subject"/></label>
    <label className="span-2">Message<textarea name="body" required rows={10} placeholder="Write your message. Paragraph breaks are preserved."/></label>
    <fieldset className="span-2 attachment-picker" key={`${mode}-${companyId}`}>
      <legend>Attachments <small>(optional)</small></legend>
      {availableDocuments.length ? availableDocuments.map(row => <label key={row.id}>
        <input name="attachment_ids" type="checkbox" value={row.id}/>
        <span><b>{row.title}</b><small>{row.company} · {row.type}</small></span>
      </label>) : <p>No authorized documents are available.</p>}
    </fieldset>
    <label>CC<input name="cc" placeholder="Optional, comma-separated"/></label>
    <label>BCC<input name="bcc" placeholder="Optional, comma-separated"/></label>
    <label>Follow-up date<input name="follow_up_at" type="datetime-local"/></label>
  </div>;
}
