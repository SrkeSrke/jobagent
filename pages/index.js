import { useState, useEffect, useCallback } from 'react'
import Head from 'next/head'

const CV_PROFILE = `Srđan Karalić — Senior Product Manager / Product Leader
Location: Prague, Czech Republic | 12+ years experience
Current: Senior PM at Rapid7 (Sep 2024–present) — internal data lake platform, strategy, governance, cross-team alignment.
Previous: Product Strategy Advisor ATP architects engineers (Vienna 2024); Product Lead Cleevio (Prague 2022-2024); Senior PM Identity Avast (Prague 2021-2022); PM Sourcefabric (Prague 2018-2021); Innovation Process Lead Creative Dock (Prague 2015-2017).
Skills: Product strategy, product discovery, B2B SaaS, data platforms, roadmapping, cross-functional leadership, stakeholder alignment, platform governance, team coaching, OKRs, lean startup.
Languages: English (full professional), Czech (limited working), Serbian/Croatian (native).
Cert: Accredited Product Manager (APDM). Education: MA International Economic & Political Studies, Charles University Prague.
Preferences: Prague-based, remote-friendly, EU roles, English or English+Czech, all PM verticals.
Target roles: Senior PM, PM, Head of Product, Product Director, Group PM, Principal PM.`

async function callClaude(system, user, useSearch = false) {
  const res = await fetch('/api/claude', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ system, user, useSearch }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'API error')
  return data.text
}

function Sidebar({ tab, setTab, appCount }) {
  const items = [
    { id: 'search', icon: '🔍', label: 'Search' },
    { id: 'cover', icon: '✍️', label: 'Cover letter' },
    { id: 'tracker', icon: '📋', label: 'Tracker', badge: appCount },
    { id: 'email', icon: '📧', label: 'Emails' },
    { id: 'profile', icon: '👤', label: 'Profile' },
  ]
  return (
    <aside style={{ width: 200, flexShrink: 0, background: '#FDFCFA', borderRight: '1px solid #DDD8CF', display: 'flex', flexDirection: 'column', height: '100vh', position: 'sticky', top: 0 }}>
      <div style={{ padding: '18px 16px 14px', borderBottom: '1px solid #DDD8CF' }}>
        <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: '-0.3px' }}>JobAgent</div>
        <div style={{ fontSize: 11, color: '#9A948C', marginTop: 2, fontFamily: 'monospace' }}>powered by Claude AI</div>
      </div>
      <nav style={{ flex: 1, padding: '8px 0' }}>
        {items.map(item => (
          <div key={item.id} onClick={() => setTab(item.id)}
            style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '9px 16px', cursor: 'pointer', fontSize: 13, borderLeft: `2px solid ${tab === item.id ? '#4A7A28' : 'transparent'}`, background: tab === item.id ? '#EBF3E3' : 'transparent', color: tab === item.id ? '#2D5016' : '#5A554E', fontWeight: tab === item.id ? 500 : 400, transition: 'all 0.1s' }}>
            <span style={{ fontSize: 15, width: 18, textAlign: 'center' }}>{item.icon}</span>
            {item.label}
            {item.badge > 0 && <span style={{ marginLeft: 'auto', background: '#4A7A28', color: 'white', fontSize: 10, padding: '1px 6px', borderRadius: 20, fontFamily: 'monospace' }}>{item.badge}</span>}
          </div>
        ))}
      </nav>
      <div style={{ padding: '12px 16px', borderTop: '1px solid #DDD8CF' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#D8EAC8', color: '#2D5016', fontSize: 11, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'monospace', flexShrink: 0 }}>SK</div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 500 }}>Srđan Karalić</div>
            <div style={{ fontSize: 11, color: '#9A948C' }}>Sr. PM · Prague</div>
          </div>
        </div>
      </div>
    </aside>
  )
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={{ display: 'block', fontSize: 11, fontWeight: 500, color: '#9A948C', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 5, fontFamily: 'monospace' }}>{label}</label>
      {children}
    </div>
  )
}

function Card({ children, style }) {
  return <div style={{ background: '#FDFCFA', border: '1px solid #DDD8CF', borderRadius: 10, padding: '14px 16px', marginBottom: 12, ...style }}>{children}</div>
}

function StatusBar({ type = 'info', children }) {
  const colors = {
    info: { bg: '#E8EEF8', color: '#1A3A6A' },
    success: { bg: '#EBF3E3', color: '#2D5016' },
    warning: { bg: '#FEF3DC', color: '#7A4E08' },
    error: { bg: '#FDECEC', color: '#7A1818' },
  }
  const c = colors[type]
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 12px', background: c.bg, color: c.color, borderRadius: 6, fontSize: 12, marginBottom: 12 }}>
      {type === 'info' && <span style={{ width: 7, height: 7, borderRadius: '50%', background: c.color, animation: 'pulse 1.2s infinite', flexShrink: 0, display: 'inline-block' }} />}
      {children}
    </div>
  )
}

function FitBadge({ score }) {
  const bg = score >= 75 ? '#EBF3E3' : score >= 55 ? '#FEF3DC' : '#EEE9E1'
  const color = score >= 75 ? '#2D5016' : score >= 55 ? '#7A4E08' : '#5A554E'
  return <span style={{ background: bg, color, fontSize: 10, fontFamily: 'monospace', padding: '3px 8px', borderRadius: 20, flexShrink: 0 }}>{score}% fit</span>
}

// ─── SEARCH PANEL ────────────────────────────────────────────────────────────
function SearchPanel({ onTrack }) {
  const [roles, setRoles] = useState('Senior PM, PM, Head of Product, Product Director, Group PM, Principal PM')
  const [loc, setLoc] = useState('Prague, remote Europe')
  const [lang, setLang] = useState('English, English+Czech')
  const [excl, setExcl] = useState('')
  const [kw, setKw] = useState('')
  const [loading, setLoading] = useState(false)
  const [jobs, setJobs] = useState([])
  const [error, setError] = useState('')
  const [statusText, setStatusText] = useState('')

  const runSearch = async () => {
    setLoading(true); setError(''); setJobs([]); setStatusText('Searching the open web for PM roles...')
    const system = `You are a job search agent for a Senior Product Manager. Search the web for CURRENT real job openings.
Return ONLY a valid JSON array — no markdown, no explanation. Each object: { "title":"", "company":"", "location":"", "remote":bool, "url":"", "source":"", "summary":"", "fit_score":0-100, "fit_reason":"", "date_posted":"" }
Find 6-10 real current openings with actual URLs. Candidate profile:\n${CV_PROFILE}`
    const user = `Search for PM job openings right now on LinkedIn, Indeed, Glassdoor, StartupJobs.cz, Jobs.cz, WeWorkRemotely, Remotive, Otta, EU-Startups, and company career pages.
Roles: ${roles}
Location: ${loc}
Languages: ${lang}
${excl ? 'Exclude: ' + excl : ''}
${kw ? 'Focus: ' + kw : 'All PM verticals — B2B, B2C, consumer, fintech, healthtech, platform, data, SaaS, etc.'}
Return only the JSON array.`
    try {
      const text = await callClaude(system, user, true)
      const m = text.match(/\[[\s\S]*\]/)
      const parsed = m ? JSON.parse(m[0]) : []
      setJobs(parsed.sort((a, b) => (b.fit_score || 0) - (a.fit_score || 0)))
    } catch (e) { setError(e.message) }
    setLoading(false)
  }

  return (
    <div>
      <div style={{ padding: '12px 24px', borderBottom: '1px solid #DDD8CF', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#FDFCFA' }}>
        <span style={{ fontSize: 17, fontWeight: 500 }}>Find roles</span>
        <button className="primary" onClick={runSearch} disabled={loading}>{loading ? '⏳ Searching...' : '⚡ Search now'}</button>
      </div>
      <div style={{ padding: '20px 24px' }}>
        <Card>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
            <Field label="Role titles"><input value={roles} onChange={e => setRoles(e.target.value)} /></Field>
            <Field label="Location"><input value={loc} onChange={e => setLoc(e.target.value)} /></Field>
            <Field label="Languages"><input value={lang} onChange={e => setLang(e.target.value)} /></Field>
            <Field label="Exclude"><input value={excl} onChange={e => setExcl(e.target.value)} placeholder="e.g. Czech only, junior" /></Field>
          </div>
          <Field label="Extra keywords (optional)"><input value={kw} onChange={e => setKw(e.target.value)} placeholder="Leave blank for all PM verticals — B2B, B2C, fintech, consumer, platform..." /></Field>
        </Card>

        {loading && <StatusBar type="info">{statusText}</StatusBar>}
        {error && <StatusBar type="error">Search failed: {error}</StatusBar>}

        {jobs.length > 0 && <div style={{ fontSize: 11, color: '#9A948C', fontFamily: 'monospace', marginBottom: 12 }}>{jobs.length} roles found · sorted by fit score</div>}

        {!loading && jobs.length === 0 && !error && (
          <div style={{ textAlign: 'center', padding: '48px 20px', color: '#9A948C' }}>
            <div style={{ fontSize: 28, marginBottom: 10 }}>🔍</div>
            <div style={{ fontSize: 14, color: '#5A554E', fontWeight: 500, marginBottom: 4 }}>Ready to search</div>
            <div style={{ fontSize: 12 }}>Configure above and click Search now</div>
          </div>
        )}

        {jobs.map((j, i) => (
          <div key={i} style={{ border: '1px solid #DDD8CF', borderRadius: 10, padding: '14px 16px', marginBottom: 10, background: '#FDFCFA' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10, marginBottom: 4 }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{j.title}</div>
                <div style={{ fontSize: 12, color: '#5A554E', marginTop: 2 }}>{j.company}</div>
              </div>
              <FitBadge score={j.fit_score || 50} />
            </div>
            <div style={{ fontSize: 11, color: '#9A948C', margin: '6px 0 8px', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <span>📍 {j.location}</span>
              {j.remote && <span>🌐 Remote</span>}
              <span>🔗 {j.source}</span>
              {j.date_posted && <span>🗓 {j.date_posted}</span>}
            </div>
            <div style={{ fontSize: 12, color: '#5A554E', lineHeight: 1.55, marginBottom: 8 }}>{j.summary}</div>
            {j.fit_reason && <div style={{ fontSize: 11, color: '#3B6D11', marginBottom: 10, fontStyle: 'italic' }}>✓ {j.fit_reason}</div>}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <a href={j.url} target="_blank" rel="noreferrer"><button>🔗 View posting</button></a>
              <button onClick={() => onTrack({ role: j.title, company: j.company, url: j.url, fit_reason: j.fit_reason })}>+ Track</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── COVER LETTER PANEL ──────────────────────────────────────────────────────
function CoverPanel({ onTrack }) {
  const [title, setTitle] = useState('')
  const [company, setCompany] = useState('')
  const [jd, setJd] = useState('')
  const [tone, setTone] = useState('professional and direct')
  const [emphasis, setEmphasis] = useState('')
  const [loading, setLoading] = useState(false)
  const [letter, setLetter] = useState('')
  const [copied, setCopied] = useState(false)
  const [gmailOpen, setGmailOpen] = useState(false)
  const [gmailTo, setGmailTo] = useState('')
  const [gmailStatus, setGmailStatus] = useState('')
  const [sending, setSending] = useState(false)

  const generate = async () => {
    if (!title || !company) { alert('Please enter job title and company.'); return }
    setLoading(true); setLetter('')
    const system = `You are an expert cover letter writer. Write compelling, personalized, human-sounding cover letters. Tone: ${tone}. Candidate:\n${CV_PROFILE}`
    const user = `Write a cover letter for:
Role: ${title}
Company: ${company}
${jd ? 'Job description:\n' + jd : ''}
${emphasis ? 'Emphasize: ' + emphasis : ''}
Rules: 3-4 paragraphs, max 350 words. Specific hook, connect 2-3 real CV experiences to the role, confident close. Sign as Srđan Karalić. No placeholders.`
    try {
      const text = await callClaude(system, user)
      setLetter(text)
    } catch (e) { alert('Error: ' + e.message) }
    setLoading(false)
  }

  const copy = () => {
    navigator.clipboard.writeText(letter).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) })
  }

  const sendGmail = async () => {
    if (!gmailTo) { alert('Please enter recipient email.'); return }
    setSending(true); setGmailStatus('Sending...')
    try {
      const res = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: gmailTo, subject: `Application for ${title} – Srđan Karalić`, body: letter })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setGmailStatus('✓ Sent successfully!')
      setTimeout(() => setGmailOpen(false), 2000)
    } catch (e) { setGmailStatus('Error: ' + e.message) }
    setSending(false)
  }

  return (
    <div>
      <div style={{ padding: '12px 24px', borderBottom: '1px solid #DDD8CF', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#FDFCFA' }}>
        <span style={{ fontSize: 17, fontWeight: 500 }}>Cover letter</span>
      </div>
      <div style={{ padding: '20px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div>
            <Field label="Job title"><input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Senior Product Manager" /></Field>
            <Field label="Company"><input value={company} onChange={e => setCompany(e.target.value)} placeholder="e.g. Productboard" /></Field>
            <Field label="Job description"><textarea value={jd} onChange={e => setJd(e.target.value)} rows={7} placeholder="Paste the job description..." /></Field>
            <Field label="Tone">
              <select value={tone} onChange={e => setTone(e.target.value)}>
                <option value="professional and direct">Professional & direct</option>
                <option value="warm and personal">Warm & personal</option>
                <option value="concise and punchy">Concise & punchy</option>
                <option value="narrative storytelling">Narrative / storytelling</option>
              </select>
            </Field>
            <Field label="Emphasize (optional)"><input value={emphasis} onChange={e => setEmphasis(e.target.value)} placeholder="e.g. team leadership, data platform" /></Field>
            <button className="primary" onClick={generate} disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
              {loading ? '⏳ Writing...' : '✍️ Generate cover letter'}
            </button>
          </div>
          <div>
            {letter && (
              <div style={{ display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
                <button onClick={copy}>{copied ? '✓ Copied!' : '📋 Copy'}</button>
                <button onClick={() => { onTrack({ role: title, company, url: '', fit_reason: 'Cover letter generated' }) }}>+ Track</button>
                <button className="primary" onClick={() => { setGmailTo(''); setGmailStatus(''); setGmailOpen(true) }}>📧 Send via Gmail</button>
              </div>
            )}
            <div style={{ border: '1px solid #DDD8CF', borderRadius: 10, padding: 14, minHeight: 360, position: 'relative' }}>
              {!letter && !loading && (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, color: '#9A948C', fontSize: 13, pointerEvents: 'none' }}>
                  <div style={{ fontSize: 22 }}>✉️</div>
                  <div>Cover letter appears here</div>
                  <div style={{ fontSize: 11 }}>Fill the form and click Generate</div>
                </div>
              )}
              {loading && <div style={{ color: '#9A948C', fontSize: 13 }}>Writing your cover letter...</div>}
              {letter && <textarea value={letter} onChange={e => setLetter(e.target.value)} style={{ width: '100%', minHeight: 330, border: 'none', outline: 'none', fontSize: 13, lineHeight: 1.75, color: '#1A1714', background: 'transparent', resize: 'none', fontFamily: 'inherit' }} />}
            </div>
          </div>
        </div>
      </div>

      {gmailOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#FDFCFA', border: '1px solid #C8C2B8', borderRadius: 10, padding: 24, width: 460, maxWidth: '95vw' }}>
            <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 14 }}>Send via Gmail</div>
            <Field label="To"><input type="email" value={gmailTo} onChange={e => setGmailTo(e.target.value)} placeholder="recipient@company.com" /></Field>
            <Field label="Subject"><input value={`Application for ${title} – Srđan Karalić`} readOnly /></Field>
            <Field label="Body"><textarea value={letter} rows={8} readOnly style={{ fontSize: 12 }} /></Field>
            {gmailStatus && <div style={{ fontSize: 12, marginBottom: 8, color: gmailStatus.startsWith('✓') ? '#2D5016' : '#7A1818' }}>{gmailStatus}</div>}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 14 }}>
              <button onClick={() => setGmailOpen(false)}>Cancel</button>
              <button className="primary" onClick={sendGmail} disabled={sending}>📤 {sending ? 'Sending...' : 'Send'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── TRACKER PANEL ───────────────────────────────────────────────────────────
function TrackerPanel({ apps, setApps }) {
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({ company: '', role: '', url: '', status: 'applied', notes: '' })

  const save = (updated) => {
    setApps(updated)
    localStorage.setItem('sk_apps', JSON.stringify(updated))
  }

  const add = () => {
    if (!form.company || !form.role) { alert('Company and role required.'); return }
    save([...apps, { id: Date.now(), ...form, date: new Date().toISOString().split('T')[0] }])
    setModalOpen(false)
    setForm({ company: '', role: '', url: '', status: 'applied', notes: '' })
  }

  const updStatus = (id, status) => save(apps.map(a => a.id === id ? { ...a, status } : a))
  const del = (id) => { if (confirm('Remove this application?')) save(apps.filter(a => a.id !== id)) }

  const statusColors = {
    applied: { bg: '#E8EEF8', color: '#1A3A6A' },
    followup: { bg: '#EEE9E1', color: '#5A554E' },
    interview: { bg: '#FEF3DC', color: '#7A4E08' },
    offer: { bg: '#EBF3E3', color: '#2D5016' },
    rejected: { bg: '#FDECEC', color: '#7A1818' },
  }

  return (
    <div>
      <div style={{ padding: '12px 24px', borderBottom: '1px solid #DDD8CF', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#FDFCFA' }}>
        <span style={{ fontSize: 17, fontWeight: 500 }}>Application tracker</span>
        <button className="primary" onClick={() => setModalOpen(true)}>+ Add</button>
      </div>
      <div style={{ padding: '20px 24px' }}>
        {apps.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 20px', color: '#9A948C' }}>
            <div style={{ fontSize: 28, marginBottom: 10 }}>📋</div>
            <div style={{ fontSize: 14, color: '#5A554E', fontWeight: 500, marginBottom: 4 }}>No applications yet</div>
            <div style={{ fontSize: 12 }}>Add from Search or click + Add above</div>
          </div>
        ) : (
          <div style={{ border: '1px solid #DDD8CF', borderRadius: 10, overflow: 'hidden', background: '#FDFCFA' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Role', 'Company', 'Date', 'Status', ''].map(h => (
                    <th key={h} style={{ textAlign: 'left', fontSize: 11, color: '#9A948C', textTransform: 'uppercase', letterSpacing: '0.5px', fontFamily: 'monospace', fontWeight: 400, padding: '8px 12px', borderBottom: '1px solid #DDD8CF' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {apps.map(a => (
                  <tr key={a.id} style={{ borderBottom: '1px solid #EEE9E1' }}>
                    <td style={{ padding: '10px 12px', fontSize: 13 }}>
                      <span style={{ fontWeight: 500 }}>{a.role}</span>
                      {a.url && <><br /><a href={a.url} target="_blank" rel="noreferrer" style={{ fontSize: 11 }}>View posting</a></>}
                    </td>
                    <td style={{ padding: '10px 12px', fontSize: 13 }}>{a.company}</td>
                    <td style={{ padding: '10px 12px', fontSize: 11, color: '#9A948C', fontFamily: 'monospace' }}>{a.date}</td>
                    <td style={{ padding: '10px 12px' }}>
                      <select value={a.status} onChange={e => updStatus(a.id, e.target.value)}
                        style={{ border: 'none', background: statusColors[a.status]?.bg, color: statusColors[a.status]?.color, fontSize: 11, padding: '3px 8px', borderRadius: 20, cursor: 'pointer', fontFamily: 'monospace', width: 'auto' }}>
                        {['applied', 'followup', 'interview', 'offer', 'rejected'].map(s => (
                          <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                      </select>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <button onClick={() => del(a.id)} style={{ fontSize: 11, padding: '3px 8px' }}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#FDFCFA', border: '1px solid #C8C2B8', borderRadius: 10, padding: 24, width: 440, maxWidth: '95vw' }}>
            <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 14 }}>Add application</div>
            <Field label="Company"><input value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} /></Field>
            <Field label="Role title"><input value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} /></Field>
            <Field label="Job URL"><input value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} placeholder="https://..." /></Field>
            <Field label="Status">
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                {['applied', 'followup', 'interview', 'offer', 'rejected'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Notes"><textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={3} /></Field>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 14 }}>
              <button onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="primary" onClick={add}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── EMAIL PANEL ─────────────────────────────────────────────────────────────
function EmailPanel() {
  const [type, setType] = useState('follow-up after submitting an application')
  const [recipient, setRecipient] = useState('')
  const [context, setContext] = useState('')
  const [extra, setExtra] = useState('')
  const [loading, setLoading] = useState(false)
  const [emailTo, setEmailTo] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [sending, setSending] = useState(false)
  const [sendStatus, setSendStatus] = useState('')

  const generate = async () => {
    setLoading(true); setBody(''); setSubject(''); setSendStatus('')
    const system = `Write career emails for a Senior PM. Return ONLY JSON: {"subject":"...","body":"..."}. No markdown, no extra text.`
    const user = `Write a ${type} email.
${recipient ? 'To: ' + recipient : ''}
${context ? 'Context: ' + context : ''}
${extra ? 'Info: ' + extra : ''}
Under 150 words. Professional but warm. Sign as Srđan Karalić.`
    try {
      const text = await callClaude(system, user)
      const m = text.match(/\{[\s\S]*\}/)
      const obj = m ? JSON.parse(m[0]) : { subject: '', body: text }
      setSubject(obj.subject || '')
      setBody(obj.body || text)
    } catch (e) { alert('Error: ' + e.message) }
    setLoading(false)
  }

  const send = async () => {
    if (!emailTo) { alert('Please enter recipient email.'); return }
    setSending(true); setSendStatus('Sending...')
    try {
      const res = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: emailTo, subject, body })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setSendStatus('✓ Sent successfully!')
    } catch (e) { setSendStatus('Error: ' + e.message) }
    setSending(false)
  }

  const copy = () => navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`).then(() => alert('Copied!'))

  return (
    <div>
      <div style={{ padding: '12px 24px', borderBottom: '1px solid #DDD8CF', background: '#FDFCFA' }}>
        <span style={{ fontSize: 17, fontWeight: 500 }}>Email assistant</span>
      </div>
      <div style={{ padding: '20px 24px' }}>
        <Card>
          <Field label="Email type">
            <select value={type} onChange={e => setType(e.target.value)}>
              <option value="follow-up after submitting an application">Follow-up after applying</option>
              <option value="thank-you after an interview">Thank-you after interview</option>
              <option value="proactive networking inquiry about PM opportunities">Proactive networking inquiry</option>
              <option value="polite withdrawal from the recruitment process">Withdraw application</option>
            </select>
          </Field>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="Recipient"><input value={recipient} onChange={e => setRecipient(e.target.value)} placeholder="e.g. Jana Novotná, Hiring Manager" /></Field>
            <Field label="Company / role"><input value={context} onChange={e => setContext(e.target.value)} placeholder="e.g. Productboard – Head of Product" /></Field>
          </div>
          <Field label="Extra context"><textarea value={extra} onChange={e => setExtra(e.target.value)} rows={3} placeholder="Interview date, topics discussed..." /></Field>
          <button className="primary" onClick={generate} disabled={loading}>{loading ? '⏳ Drafting...' : '📧 Draft email'}</button>
        </Card>

        {body && (
          <Card>
            <Field label="To"><input value={emailTo} onChange={e => setEmailTo(e.target.value)} placeholder="recipient@company.com" /></Field>
            <Field label="Subject"><input value={subject} onChange={e => setSubject(e.target.value)} /></Field>
            <Field label="Body"><textarea value={body} onChange={e => setBody(e.target.value)} rows={10} /></Field>
            {sendStatus && <div style={{ fontSize: 12, marginBottom: 8, color: sendStatus.startsWith('✓') ? '#2D5016' : '#7A1818' }}>{sendStatus}</div>}
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <button onClick={copy}>📋 Copy</button>
              <button className="primary" onClick={send} disabled={sending}>📤 {sending ? 'Sending...' : 'Send via Gmail'}</button>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}

// ─── PROFILE PANEL ───────────────────────────────────────────────────────────
function ProfilePanel() {
  const skills = ['Product strategy', 'Product discovery', 'B2B SaaS', 'Data platforms', 'Roadmapping', 'Stakeholder alignment', 'Cross-functional leadership', 'Platform governance', 'Team coaching', 'OKRs', 'Lean startup']
  const langs = ['English (Full Professional)', 'Czech (Limited Working)', 'Serbian (Native)', 'Croatian (Native)']
  const exp = [
    { role: 'Senior Product Manager', company: 'Rapid7', period: 'Sep 2024 – Present · Prague' },
    { role: 'Product Strategy Advisor', company: 'ATP architects engineers', period: 'Apr–Sep 2024 · Vienna' },
    { role: 'Product Lead', company: 'Cleevio', period: 'May 2022 – Feb 2024 · Prague' },
    { role: 'Senior PM, Identity', company: 'Avast', period: 'May 2021 – Jun 2022 · Prague' },
    { role: 'Product Manager', company: 'Sourcefabric', period: '2018–2021 · Prague' },
    { role: 'Innovation Process Lead', company: 'Creative Dock', period: '2015–2017 · Prague' },
  ]
  const Tag = ({ label }) => <span style={{ display: 'inline-block', padding: '3px 10px', background: '#EEE9E1', color: '#5A554E', borderRadius: 20, fontSize: 12, margin: '2px 3px 0 0' }}>{label}</span>
  const SectionTitle = ({ children }) => <div style={{ fontSize: 11, fontFamily: 'monospace', color: '#9A948C', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 10 }}>{children}</div>

  return (
    <div>
      <div style={{ padding: '12px 24px', borderBottom: '1px solid #DDD8CF', background: '#FDFCFA' }}>
        <span style={{ fontSize: 17, fontWeight: 500 }}>My profile</span>
      </div>
      <div style={{ padding: '20px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Card>
            <SectionTitle>Experience</SectionTitle>
            {exp.map((e, i) => (
              <div key={i} style={{ marginBottom: i < exp.length - 1 ? 12 : 0, paddingBottom: i < exp.length - 1 ? 12 : 0, borderBottom: i < exp.length - 1 ? '1px solid #EEE9E1' : 'none' }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{e.role}</div>
                <div style={{ fontSize: 12, color: '#5A554E' }}>{e.company}</div>
                <div style={{ fontSize: 11, color: '#9A948C', fontFamily: 'monospace' }}>{e.period}</div>
              </div>
            ))}
          </Card>
          <div>
            <Card><SectionTitle>Core skills</SectionTitle><div>{skills.map(s => <Tag key={s} label={s} />)}</div></Card>
            <Card><SectionTitle>Languages</SectionTitle><div>{langs.map(l => <Tag key={l} label={l} />)}</div></Card>
            <Card>
              <SectionTitle>Search preferences</SectionTitle>
              <div style={{ fontSize: 13, color: '#5A554E', lineHeight: 1.9 }}>
                <div>Prague-based, remote-friendly</div>
                <div>Occasional travel OK</div>
                <div>EU / remote Europe roles</div>
                <div>English or English+Czech roles</div>
                <div>All PM verticals — B2B, B2C, platform, consumer</div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function Home() {
  const [tab, setTab] = useState('search')
  const [apps, setApps] = useState([])

  useEffect(() => {
    const saved = localStorage.getItem('sk_apps')
    if (saved) setApps(JSON.parse(saved))
  }, [])

  const addToTracker = useCallback(({ role, company, url, fit_reason }) => {
    setApps(prev => {
      const updated = [...prev, { id: Date.now(), role, company, url: url || '', status: 'applied', date: new Date().toISOString().split('T')[0], notes: fit_reason || '' }]
      localStorage.setItem('sk_apps', JSON.stringify(updated))
      return updated
    })
    alert(`"${role}" at ${company} added to tracker!`)
  }, [])

  return (
    <>
      <Head>
        <title>JobAgent — Srđan Karalić</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <style>{`@keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.4;transform:scale(0.7)} }`}</style>
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar tab={tab} setTab={setTab} appCount={apps.length} />
        <main style={{ flex: 1, minWidth: 0, overflowY: 'auto' }}>
          {tab === 'search' && <SearchPanel onTrack={addToTracker} />}
          {tab === 'cover' && <CoverPanel onTrack={addToTracker} />}
          {tab === 'tracker' && <TrackerPanel apps={apps} setApps={setApps} />}
          {tab === 'email' && <EmailPanel />}
          {tab === 'profile' && <ProfilePanel />}
        </main>
      </div>
    </>
  )
}
