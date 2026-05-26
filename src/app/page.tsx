'use client'
import { useState, useCallback } from 'react'

// ── Types ────────────────────────────────────────────────────────────────────
interface Job {
  id: string
  title: string
  company: string
  location: string
  salary?: string
  url: string
  portal: string
  tags: string[]
  status: 'saved' | 'applied' | 'interviewing' | 'rejected' | 'offer'
  dateAdded: string
  jd?: string
  tailoredResume?: string
  coverLetter?: string
  atsScore?: number
}

// ── Constants ─────────────────────────────────────────────────────────────────
const DEFAULT_RESUME = `NAMAN RAWAL
Senior Cloud & DevOps Engineer | Gurugram, India
LinkedIn: linkedin.com/in/namanrawal | GitHub: github.com/namanrawal

SUMMARY
Senior Cloud & DevOps Engineer with ~9 years of IT experience specializing in cloud infrastructure, container orchestration, and infrastructure-as-code. Certified CKA, AWS Solutions Architect Associate, Terraform Associate, Azure Administrator, and RHCE/RHCSA. Currently at American Express, Gurugram, delivering scalable, secure, cost-optimized cloud-native solutions.

CERTIFICATIONS
• CKA — Certified Kubernetes Administrator
• AWS Solutions Architect Associate
• HashiCorp Terraform Associate
• Microsoft Azure Administrator (AZ-104)
• RHCE / RHCSA — Red Hat Certified Engineer / System Administrator

TECHNICAL SKILLS
Cloud: AWS (EC2, EKS, Lambda, S3, RDS, VPC, IAM, CloudWatch, Cost Explorer), Azure (AKS, ARM, Monitor)
Containers & Orchestration: Kubernetes (HPA, Ingress, RBAC, rolling deployments, cluster monitoring), Docker, Helm
IaC: Terraform (modules, workspaces, Terraform Cloud/Enterprise, OIDC, IRSA), Ansible
CI/CD: Jenkins, GitHub Actions, ArgoCD, GitOps
Monitoring: Prometheus, Grafana, Alertmanager, ELK Stack
Linux: RHEL/CentOS administration, scripting (Bash), large-scale ops (4000+ servers at TCS)
Databases: RDS (MySQL/PostgreSQL), Redis
Other: Kafka, Vault, Python (scripting), Git

EXPERIENCE

American Express | Senior Cloud & DevOps Engineer | Gurugram | 2022–Present
• Architected and managed EKS clusters supporting mission-critical financial workloads
• Implemented Kubernetes HPA, Ingress controllers, and rolling deployment strategies
• Built Terraform modules for VPC, RDS, EC2 standardizing infra-as-code across teams
• Integrated Terraform Cloud with IRSA for OIDC-based dynamic credentials on EKS agents
• Set up Prometheus + Grafana + Alertmanager observability stack with custom alert rules
• Managed CI/CD pipelines via Jenkins and GitHub Actions for 20+ microservices
• Led cost optimization initiatives saving ~$200K annually through right-sizing & reserved instances

TCS (Tata Consultancy Services) | DevOps/Cloud Engineer | 2018–2022
• Managed Linux infrastructure at scale (4,000+ RHEL/CentOS servers)
• Implemented Ansible playbooks for configuration management across server fleet
• Migrated on-premises workloads to AWS, reducing infra costs by 35%
• Built CI/CD pipelines with Jenkins, reducing deployment time from days to hours
• Deployed containerized applications using Docker and early Kubernetes adoption

Previous Roles | 2015–2018
• System Administrator roles focusing on Linux, networking, and infrastructure automation

EDUCATION
Bachelor of Technology (B.Tech) | Computer Science`

const STATUS_COLORS: Record<Job['status'], string> = {
  saved: '#3b82f6',
  applied: '#8b5cf6',
  interviewing: '#f59e0b',
  rejected: '#ef4444',
  offer: '#10b981',
}

const STATUS_LABELS: Record<Job['status'], string> = {
  saved: 'Saved',
  applied: 'Applied',
  interviewing: 'Interviewing',
  rejected: 'Rejected',
  offer: 'Offer 🎉',
}

const PORTALS = [
  { name: 'LinkedIn', url: 'https://www.linkedin.com/jobs/search/?keywords=Senior+DevOps+Engineer+AWS+Kubernetes&location=India', color: '#0077b5' },
  { name: 'Naukri', url: 'https://www.naukri.com/cloud-devops-engineer-jobs?experienceList=7,8,9,10', color: '#ff7555' },
  { name: 'Indeed', url: 'https://in.indeed.com/jobs?q=Senior+DevOps+Engineer+AWS+Kubernetes&l=India', color: '#2164f3' },
  { name: 'Wellfound', url: 'https://wellfound.com/role/l/devops-engineer/india', color: '#fb5b5a' },
  { name: 'Instahyre', url: 'https://www.instahyre.com/search-jobs/?q=devops+engineer', color: '#6c63ff' },
]

// ── Styles ────────────────────────────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const S: Record<string, any> = {
  root: { minHeight: '100vh', background: '#0a0a0f', color: '#e8e8f0', fontFamily: "'Space Grotesk', sans-serif" },
  header: {
    background: 'linear-gradient(135deg, #0d0d1a 0%, #111128 100%)',
    borderBottom: '1px solid #1e1e3a',
    padding: '0 32px',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    height: 64, position: 'sticky', top: 0, zIndex: 100,
    backdropFilter: 'blur(10px)',
  },
  logo: { display: 'flex', alignItems: 'center', gap: 10 },
  logoIcon: { fontSize: 22 },
  logoText: { fontWeight: 700, fontSize: 18, background: 'linear-gradient(135deg, #818cf8, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
  nav: { display: 'flex', gap: 4 },
  navBtn: (active: boolean): React.CSSProperties => ({
    padding: '6px 16px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 500,
    background: active ? 'rgba(129,140,248,0.2)' : 'transparent',
    color: active ? '#818cf8' : '#888',
    transition: 'all 0.2s',
  }),
  main: { maxWidth: 1280, margin: '0 auto', padding: '32px 24px' },
  card: {
    background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: 16, padding: 24,
  },
  heading: { fontSize: 22, fontWeight: 700, marginBottom: 4, color: '#e8e8f0' },
  sub: { fontSize: 13, color: '#666', marginBottom: 20 },
  input: {
    width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 10, padding: '10px 14px', color: '#e8e8f0', fontSize: 14,
    outline: 'none', boxSizing: 'border-box' as const,
    fontFamily: "'Space Grotesk', sans-serif",
  },
  textarea: {
    width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 10, padding: '12px 14px', color: '#e8e8f0', fontSize: 13,
    outline: 'none', resize: 'vertical' as const, boxSizing: 'border-box' as const,
    fontFamily: "'JetBrains Mono', monospace", lineHeight: 1.6,
  },
  btn: (variant: 'primary' | 'secondary' | 'ghost' | 'danger' = 'primary') => ({
    padding: '10px 20px', borderRadius: 10, cursor: 'pointer',
    fontSize: 14, fontWeight: 600, transition: 'all 0.2s', display: 'inline-flex', alignItems: 'center', gap: 6,
    background: variant === 'primary' ? 'linear-gradient(135deg, #818cf8, #c084fc)'
      : variant === 'secondary' ? 'rgba(129,140,248,0.15)'
      : variant === 'danger' ? 'rgba(239,68,68,0.15)'
      : 'transparent',
    color: variant === 'primary' ? '#fff'
      : variant === 'danger' ? '#ef4444'
      : '#818cf8',
    border: variant === 'ghost' ? '1px solid rgba(129,140,248,0.3)' : 'none',
  }),
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  label: { fontSize: 12, fontWeight: 600, color: '#888', textTransform: 'uppercase' as const, letterSpacing: '0.05em', marginBottom: 6, display: 'block' },
  badge: (color: string): React.CSSProperties => ({
    padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
    background: color + '22', color: color, border: `1px solid ${color}44`,
  }),
  tag: {
    padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 500,
    background: 'rgba(129,140,248,0.1)', color: '#818cf8', border: '1px solid rgba(129,140,248,0.2)',
  },
  glow: {
    position: 'absolute' as const, width: 400, height: 400, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(129,140,248,0.08) 0%, transparent 70%)',
    pointerEvents: 'none' as const, top: -100, right: -100,
  },
  spinner: {
    width: 18, height: 18, border: '2px solid rgba(255,255,255,0.2)',
    borderTopColor: '#818cf8', borderRadius: '50%',
    animation: 'spin 0.8s linear infinite', display: 'inline-block',
  },
}

// ── Claude API call ────────────────────────────────────────────────────────────
async function callClaude(system: string, userMsg: string): Promise<string> {
  const res = await fetch('/api/claude', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ system, messages: [{ role: 'user', content: userMsg }] }),
  })
  const data = await res.json()
  if (data.error) throw new Error(data.error)
  return data.content?.[0]?.text ?? ''
}

// ── Sub-components ─────────────────────────────────────────────────────────────

function Spinner() {
  return <span style={S.spinner} />
}

function StatsBar({ jobs }: { jobs: Job[] }) {
  const counts = jobs.reduce((acc, j) => { acc[j.status] = (acc[j.status] || 0) + 1; return acc }, {} as Record<string, number>)
  const stats = [
    { label: 'Total', value: jobs.length, color: '#818cf8' },
    { label: 'Applied', value: counts.applied || 0, color: '#c084fc' },
    { label: 'Interviewing', value: counts.interviewing || 0, color: '#f59e0b' },
    { label: 'Offers', value: counts.offer || 0, color: '#10b981' },
  ]
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 }}>
      {stats.map(s => (
        <div key={s.label} style={{ ...S.card, textAlign: 'center', padding: '16px 12px', borderColor: s.color + '33' }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</div>
          <div style={{ fontSize: 12, color: '#666', marginTop: 2 }}>{s.label}</div>
        </div>
      ))}
    </div>
  )
}

function JobCard({ job, onSelect, onStatusChange, onDelete }: {
  job: Job
  onSelect: () => void
  onStatusChange: (id: string, status: Job['status']) => void
  onDelete: (id: string) => void
}) {
  return (
    <div style={{ ...S.card, cursor: 'pointer', transition: 'all 0.2s', position: 'relative', overflow: 'hidden' }}
      onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(129,140,248,0.4)')}
      onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)')}
    >
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: STATUS_COLORS[job.status] }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
        <div onClick={onSelect} style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: '#e8e8f0', marginBottom: 2 }}>{job.title}</div>
          <div style={{ fontSize: 13, color: '#888' }}>{job.company} · {job.location}</div>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {job.atsScore && <div style={{ ...S.badge(job.atsScore >= 75 ? '#10b981' : job.atsScore >= 55 ? '#f59e0b' : '#ef4444'), fontSize: 11 }}>ATS {job.atsScore}%</div>}
          <span style={S.badge(STATUS_COLORS[job.status])}>{STATUS_LABELS[job.status]}</span>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
        {job.tags.slice(0, 5).map(t => <span key={t} style={S.tag}>{t}</span>)}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 6 }}>
          <select
            value={job.status}
            onChange={e => onStatusChange(job.id, e.target.value as Job['status'])}
            style={{ ...S.input, width: 'auto', padding: '4px 8px', fontSize: 12 }}
            onClick={e => e.stopPropagation()}
          >
            {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <a href={job.url} target="_blank" rel="noreferrer"
            style={{ ...S.btn('ghost'), padding: '4px 12px', fontSize: 12, textDecoration: 'none' }}
            onClick={e => e.stopPropagation()}>
            Open ↗
          </a>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button style={{ ...S.btn('secondary'), padding: '4px 12px', fontSize: 12 }} onClick={onSelect}>Tailor Resume</button>
          <button style={{ ...S.btn('danger'), padding: '4px 10px', fontSize: 12 }} onClick={() => onDelete(job.id)}>✕</button>
        </div>
      </div>
    </div>
  )
}

// ── Add Job Modal ─────────────────────────────────────────────────────────────
function AddJobModal({ onAdd, onClose }: { onAdd: (j: Omit<Job, 'id' | 'dateAdded'>) => void; onClose: () => void }) {
  const [form, setForm] = useState({ title: '', company: '', location: '', salary: '', url: '', portal: 'LinkedIn', tags: '', jd: '' })
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const handleAdd = () => {
    if (!form.title || !form.company) return
    onAdd({
      title: form.title, company: form.company, location: form.location,
      salary: form.salary, url: form.url, portal: form.portal,
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      status: 'saved', jd: form.jd,
    })
    onClose()
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 24 }}>
      <div style={{ ...S.card, maxWidth: 620, width: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ ...S.heading, marginBottom: 0 }}>Add New Job</h3>
          <button style={{ ...S.btn('ghost'), padding: '4px 12px' }} onClick={onClose}>✕ Close</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
          {[['title', 'Job Title *'], ['company', 'Company *'], ['location', 'Location'], ['salary', 'Salary Range']].map(([k, l]) => (
            <div key={k}>
              <label style={S.label}>{l}</label>
              <input style={S.input} placeholder={l} value={(form as any)[k]} onChange={e => set(k, e.target.value)} />
            </div>
          ))}
        </div>
        <div style={{ marginBottom: 14 }}>
          <label style={S.label}>Job URL</label>
          <input style={S.input} placeholder="https://..." value={form.url} onChange={e => set('url', e.target.value)} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
          <div>
            <label style={S.label}>Portal</label>
            <select style={S.input} value={form.portal} onChange={e => set('portal', e.target.value)}>
              {PORTALS.map(p => <option key={p.name}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label style={S.label}>Skills / Tags (comma separated)</label>
            <input style={S.input} placeholder="AWS, Kubernetes, Terraform" value={form.tags} onChange={e => set('tags', e.target.value)} />
          </div>
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={S.label}>Job Description (paste for AI tailoring)</label>
          <textarea style={{ ...S.textarea, minHeight: 120 }} placeholder="Paste the full JD here..." value={form.jd} onChange={e => set('jd', e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button style={S.btn('ghost')} onClick={onClose}>Cancel</button>
          <button style={S.btn('primary')} onClick={handleAdd}>Add Job</button>
        </div>
      </div>
    </div>
  )
}

// ── Job Detail / AI Panel ──────────────────────────────────────────────────────
function JobDetail({ job, resume, onUpdate, onClose }: {
  job: Job; resume: string
  onUpdate: (id: string, patch: Partial<Job>) => void
  onClose: () => void
}) {
  const [loading, setLoading] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'resume' | 'cover' | 'analysis'>('resume')
  const [jd, setJd] = useState(job.jd || '')

  const tailorResume = async () => {
    if (!jd.trim()) return alert('Please paste a Job Description first.')
    setLoading('resume')
    try {
      const result = await callClaude(
        `You are an expert resume writer and ATS optimization specialist. You tailor resumes to specific job descriptions to maximize ATS scores and recruiter attention. Always output a clean, professional resume in plain text format.`,
        `Here is my current resume:\n\n${resume}\n\n---\nHere is the Job Description I'm applying to:\n\n${jd}\n\n---\nPlease tailor my resume to this JD. Do these things:
1. Reorder and emphasize skills/experience that match the JD most
2. Mirror keywords from the JD naturally throughout the resume
3. Quantify achievements where possible
4. Keep everything truthful — only rephrase/reorder, don't fabricate
5. At the very top, add a line: "ATS MATCH SCORE: XX%" based on your assessment
6. Output only the full tailored resume in clean text, nothing else.`
      )
      const scoreMatch = result.match(/ATS MATCH SCORE:\s*(\d+)%/i)
      const atsScore = scoreMatch ? parseInt(scoreMatch[1]) : undefined
      onUpdate(job.id, { tailoredResume: result, jd, atsScore })
    } catch (e) { alert('Error: ' + e) }
    setLoading(null)
  }

  const genCoverLetter = async () => {
    if (!jd.trim()) return alert('Please paste a Job Description first.')
    setLoading('cover')
    try {
      const result = await callClaude(
        `You are an expert cover letter writer. Write compelling, concise cover letters that get interviews. Be specific, confident, and avoid generic phrases.`,
        `Write a cover letter for this job application.\n\nMy resume:\n${resume}\n\nJob Description:\n${jd}\n\nInstructions:
- Address it to the Hiring Manager
- 3 paragraphs: hook/fit, specific value I bring, call to action
- Reference 2-3 specific things from the JD
- Keep it under 300 words
- Confident but not arrogant tone
- Sign off as Naman Rawal`
      )
      onUpdate(job.id, { coverLetter: result, jd })
    } catch (e) { alert('Error: ' + e) }
    setLoading(null)
  }

  const analyzeJob = async () => {
    if (!jd.trim()) return alert('Please paste a Job Description first.')
    setLoading('analysis')
    try {
      const result = await callClaude(
        `You are a career strategist and recruiter with 15 years experience. Analyze job descriptions and give actionable, honest advice.`,
        `Analyze this job opportunity for me.\n\nMy Profile:\n${resume}\n\nJob Description:\n${jd}\n\nProvide:
1. **Fit Score** (0-100) with brief reasoning
2. **Top 5 Matching Strengths** (be specific)
3. **Top 3 Gaps/Risks** (honest assessment)
4. **Salary Negotiation Tip** based on the role
5. **Interview Prep** — top 3 likely technical questions for this specific role
6. **Red Flags** (if any in the JD — unrealistic expectations, signs of poor culture, etc.)
7. **Recommendation** — Apply strongly / Apply with caveats / Skip

Format with markdown headers and bullet points.`
      )
      onUpdate(job.id, { jd })
      // Store analysis in local state
      setAnalysis(result)
    } catch (e) { alert('Error: ' + e) }
    setLoading(null)
    setActiveTab('analysis')
  }

  const [analysis, setAnalysis] = useState('')

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => alert('Copied to clipboard!'))
  }

  const downloadTxt = (text: string, filename: string) => {
    const blob = new Blob([text], { type: 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = filename
    a.click()
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 }}>
      <div style={{ ...S.card, maxWidth: 900, width: '100%', maxHeight: '95vh', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexShrink: 0 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 18, color: '#e8e8f0' }}>{job.title}</div>
            <div style={{ color: '#888', fontSize: 14 }}>{job.company} · {job.location}</div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {job.atsScore && <span style={S.badge(job.atsScore >= 75 ? '#10b981' : '#f59e0b')}>ATS {job.atsScore}%</span>}
            <a href={job.url} target="_blank" rel="noreferrer" style={{ ...S.btn('secondary'), textDecoration: 'none', fontSize: 13 }}>Open Job ↗</a>
            <button style={{ ...S.btn('ghost'), padding: '8px 14px' }} onClick={onClose}>✕</button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 16, flex: 1, minHeight: 0 }}>
          {/* Left: JD input + actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={S.label}>Job Description</label>
              <textarea
                style={{ ...S.textarea, minHeight: 200, fontSize: 12 }}
                placeholder="Paste the full job description here to enable AI features..."
                value={jd}
                onChange={e => { setJd(e.target.value); onUpdate(job.id, { jd: e.target.value }) }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button style={{ ...S.btn('primary'), justifyContent: 'center' }} onClick={tailorResume} disabled={!!loading}>
                {loading === 'resume' ? <><Spinner /> Tailoring...</> : '✨ Tailor Resume to JD'}
              </button>
              <button style={{ ...S.btn('secondary'), justifyContent: 'center' }} onClick={genCoverLetter} disabled={!!loading}>
                {loading === 'cover' ? <><Spinner /> Writing...</> : '📝 Generate Cover Letter'}
              </button>
              <button style={{ ...S.btn('ghost'), justifyContent: 'center' }} onClick={analyzeJob} disabled={!!loading}>
                {loading === 'analysis' ? <><Spinner /> Analyzing...</> : '🔍 Analyze Job Fit'}
              </button>
            </div>
          </div>

          {/* Right: Results */}
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexShrink: 0 }}>
              {(['resume', 'cover', 'analysis'] as const).map(tab => (
                <button key={tab} style={{ ...S.navBtn(activeTab === tab), padding: '6px 14px', fontSize: 12 }} onClick={() => setActiveTab(tab)}>
                  {tab === 'resume' ? 'Tailored Resume' : tab === 'cover' ? 'Cover Letter' : 'Job Analysis'}
                </button>
              ))}
            </div>
            <div style={{ flex: 1, overflowY: 'auto', background: 'rgba(0,0,0,0.3)', borderRadius: 10, padding: 16, border: '1px solid rgba(255,255,255,0.06)', minHeight: 0 }}>
              {activeTab === 'resume' && (
                job.tailoredResume ? (
                  <div>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                      <button style={{ ...S.btn('secondary'), fontSize: 12, padding: '4px 12px' }} onClick={() => copyToClipboard(job.tailoredResume!)}>📋 Copy</button>
                      <button style={{ ...S.btn('ghost'), fontSize: 12, padding: '4px 12px' }} onClick={() => downloadTxt(job.tailoredResume!, `Resume_${job.company}.txt`)}>⬇ Download</button>
                    </div>
                    <pre style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11.5, lineHeight: 1.7, color: '#c8c8d8', whiteSpace: 'pre-wrap', margin: 0 }}>{job.tailoredResume}</pre>
                  </div>
                ) : <div style={{ color: '#555', fontSize: 13, paddingTop: 40, textAlign: 'center' }}>Paste a JD and click "Tailor Resume" to get a customized version</div>
              )}
              {activeTab === 'cover' && (
                job.coverLetter ? (
                  <div>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                      <button style={{ ...S.btn('secondary'), fontSize: 12, padding: '4px 12px' }} onClick={() => copyToClipboard(job.coverLetter!)}>📋 Copy</button>
                      <button style={{ ...S.btn('ghost'), fontSize: 12, padding: '4px 12px' }} onClick={() => downloadTxt(job.coverLetter!, `CoverLetter_${job.company}.txt`)}>⬇ Download</button>
                    </div>
                    <pre style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, lineHeight: 1.8, color: '#c8c8d8', whiteSpace: 'pre-wrap', margin: 0 }}>{job.coverLetter}</pre>
                  </div>
                ) : <div style={{ color: '#555', fontSize: 13, paddingTop: 40, textAlign: 'center' }}>Paste a JD and click "Generate Cover Letter"</div>
              )}
              {activeTab === 'analysis' && (
                analysis ? (
                  <div style={{ fontSize: 13, lineHeight: 1.8, color: '#c8c8d8' }}>
                    {analysis.split('\n').map((line, i) => {
                      if (line.startsWith('**') && line.endsWith('**')) {
                        return <div key={i} style={{ fontWeight: 700, color: '#818cf8', marginTop: 16, marginBottom: 4, fontSize: 14 }}>{line.replace(/\*\*/g, '')}</div>
                      }
                      if (line.startsWith('- ') || line.startsWith('• ')) {
                        return <div key={i} style={{ paddingLeft: 16, marginBottom: 4, color: '#b8b8c8' }}>• {line.replace(/^[-•]\s/, '')}</div>
                      }
                      return <div key={i} style={{ marginBottom: line ? 2 : 8 }}>{line}</div>
                    })}
                  </div>
                ) : <div style={{ color: '#555', fontSize: 13, paddingTop: 40, textAlign: 'center' }}>Paste a JD and click "Analyze Job Fit"</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Resume Editor ──────────────────────────────────────────────────────────────
function ResumeEditor({ resume, onSave }: { resume: string; onSave: (r: string) => void }) {
  const [val, setVal] = useState(resume)
  const [saved, setSaved] = useState(false)
  const [improving, setImproving] = useState(false)

  const save = () => { onSave(val); setSaved(true); setTimeout(() => setSaved(false), 2000) }

  const improveWithAI = async () => {
    setImproving(true)
    try {
      const result = await callClaude(
        `You are a senior resume writer specializing in DevOps, Cloud Engineering, and Platform Engineering roles. You write resumes that get shortlisted at top tech companies and MNCs.`,
        `Please improve and optimize this resume for maximum impact for Senior DevOps/Cloud/Platform Engineering roles in India. Focus on:
1. Strong action verbs and quantified achievements
2. Keyword optimization for ATS (Kubernetes, AWS, Terraform, CI/CD, etc.)
3. Clear value proposition in the summary
4. Tightening language — remove fluff, add specifics
5. Proper formatting with clear sections

Current Resume:\n\n${val}\n\nOutput only the improved resume in clean text format, no commentary.`
      )
      setVal(result)
    } catch (e) { alert('Error: ' + e) }
    setImproving(false)
  }

  return (
    <div style={S.card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <h2 style={S.heading}>My Resume</h2>
          <p style={S.sub}>This is your base resume — AI will tailor it per job when you use "Tailor Resume"</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={S.btn('ghost')} onClick={improveWithAI} disabled={improving}>
            {improving ? <><Spinner /> Improving...</> : '✨ AI Improve'}
          </button>
          <button style={{ ...S.btn('primary'), background: saved ? '#10b981' : undefined }} onClick={save}>
            {saved ? '✓ Saved!' : '💾 Save Resume'}
          </button>
        </div>
      </div>
      <textarea
        style={{ ...S.textarea, minHeight: 600, fontSize: 12.5 }}
        value={val}
        onChange={e => setVal(e.target.value)}
      />
    </div>
  )
}

// ── Portals Tab ────────────────────────────────────────────────────────────────
function PortalsTab() {
  const searches = [
    { label: 'Senior DevOps Engineer', query: 'Senior+DevOps+Engineer+AWS+Kubernetes' },
    { label: 'Platform Engineer', query: 'Platform+Engineer+Kubernetes+Terraform' },
    { label: 'Cloud Architect', query: 'Cloud+Architect+AWS+Azure' },
    { label: 'SRE / Site Reliability', query: 'Site+Reliability+Engineer+SRE+AWS' },
    { label: 'Infrastructure Engineer', query: 'Infrastructure+Engineer+DevOps+Cloud' },
  ]

  return (
    <div>
      <div style={{ ...S.card, marginBottom: 24 }}>
        <h2 style={S.heading}>Quick Search on Portals</h2>
        <p style={S.sub}>Open your saved searches on job portals instantly</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12, marginBottom: 20 }}>
          {PORTALS.map(portal => (
            <div key={portal.name} style={{ ...S.card, padding: 16, borderColor: portal.color + '44' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontWeight: 700, color: portal.color, fontSize: 15 }}>{portal.name}</span>
                <a href={portal.url} target="_blank" rel="noreferrer"
                  style={{ ...S.btn('ghost'), padding: '4px 12px', fontSize: 12, textDecoration: 'none', borderColor: portal.color + '66', color: portal.color }}>
                  Open ↗
                </a>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {searches.slice(0, 3).map(s => {
                  const urls: Record<string, string> = {
                    LinkedIn: `https://www.linkedin.com/jobs/search/?keywords=${s.query}&location=India`,
                    Naukri: `https://www.naukri.com/${s.query.toLowerCase().replace(/\+/g, '-')}-jobs?experienceList=7,8,9,10`,
                    Indeed: `https://in.indeed.com/jobs?q=${s.query}&l=India`,
                    Wellfound: `https://wellfound.com/role/l/${s.query.split('+')[0].toLowerCase()}/india`,
                    Instahyre: `https://www.instahyre.com/search-jobs/?q=${s.query.split('+').slice(0, 2).join('+')}`,
                  }
                  return (
                    <a key={s.label} href={urls[portal.name] || portal.url} target="_blank" rel="noreferrer"
                      style={{ fontSize: 12, color: '#888', textDecoration: 'none', padding: '4px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                      onMouseEnter={e => (e.currentTarget.style.color = portal.color)}
                      onMouseLeave={e => (e.currentTarget.style.color = '#888')}>
                      → {s.label}
                    </a>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={S.card}>
        <h2 style={{ ...S.heading, marginBottom: 16 }}>Suggested Searches for Your Profile</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {['Senior DevOps Engineer', 'Platform Engineer', 'Cloud Architect', 'Infrastructure Specialist', 'SRE Lead', 'DevOps Lead', 'AWS DevOps', 'Kubernetes Administrator', 'Cloud Engineer AWS Azure', 'DevSecOps Engineer'].map(q => (
            <a key={q} href={`https://www.naukri.com/${q.toLowerCase().replace(/\s+/g, '-')}-jobs`} target="_blank" rel="noreferrer"
              style={{ ...S.tag, textDecoration: 'none', padding: '6px 14px', fontSize: 13 }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(129,140,248,0.2)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'rgba(129,140,248,0.1)')}>
              {q} ↗
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState<'board' | 'portals' | 'resume'>('board')
  const [jobs, setJobs] = useState<Job[]>([
    {
      id: '1', title: 'Senior DevOps Engineer', company: 'Deloitte India', location: 'Gurugram',
      salary: '₹22–32 LPA', url: 'https://apply.deloitte.com/careers/SearchJobs/', portal: 'LinkedIn',
      tags: ['AWS', 'Kubernetes', 'Terraform', 'CI/CD', 'DevOps'],
      status: 'saved', dateAdded: new Date().toISOString(),
    },
    {
      id: '2', title: 'Lead Platform Engineer', company: 'PhonePe', location: 'Bangalore',
      salary: '₹28–45 LPA', url: 'https://www.phonepe.com/en/careers/', portal: 'LinkedIn',
      tags: ['AWS', 'EKS', 'Terraform', 'SRE', 'Fintech'],
      status: 'saved', dateAdded: new Date().toISOString(),
    },
    {
      id: '3', title: 'Cloud DevOps Engineer', company: 'Synechron Technologies', location: 'Pune',
      salary: '₹20–30 LPA', url: 'https://www.synechron.com/en-in/careers/jobs', portal: 'Naukri',
      tags: ['Terraform', 'AWS', 'Kubernetes', 'DevOps'],
      status: 'applied', dateAdded: new Date().toISOString(),
    },
  ])
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const [resume, setResume] = useState(DEFAULT_RESUME)
  const [filter, setFilter] = useState<Job['status'] | 'all'>('all')
  const [search, setSearch] = useState('')

  const addJob = (j: Omit<Job, 'id' | 'dateAdded'>) => {
    setJobs(prev => [...prev, { ...j, id: Date.now().toString(), dateAdded: new Date().toISOString() }])
  }

  const updateJob = useCallback((id: string, patch: Partial<Job>) => {
    setJobs(prev => prev.map(j => j.id === id ? { ...j, ...patch } : j))
    setSelectedJob(prev => prev?.id === id ? { ...prev, ...patch } : prev)
  }, [])

  const deleteJob = (id: string) => setJobs(prev => prev.filter(j => j.id !== id))

  const filtered = jobs.filter(j => {
    const matchStatus = filter === 'all' || j.status === filter
    const matchSearch = !search || j.title.toLowerCase().includes(search.toLowerCase()) || j.company.toLowerCase().includes(search.toLowerCase())
    return matchStatus && matchSearch
  })

  return (
    <div style={S.root}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(129,140,248,0.3); border-radius: 3px; }
        select option { background: #1a1a2e; }
      `}</style>

      {/* Header */}
      <header style={S.header}>
        <div style={S.logo}>
          <span style={S.logoIcon}>🚀</span>
          <span style={S.logoText}>JobHunter Pro</span>
          <span style={{ fontSize: 11, color: '#444', marginLeft: 6, background: 'rgba(129,140,248,0.1)', padding: '2px 8px', borderRadius: 20, border: '1px solid rgba(129,140,248,0.2)' }}>Naman Rawal</span>
        </div>
        <nav style={S.nav}>
          {(['board', 'portals', 'resume'] as const).map(t => (
            <button key={t} style={S.navBtn(tab === t)} onClick={() => setTab(t)}>
              {t === 'board' ? '📋 Job Board' : t === 'portals' ? '🌐 Portals' : '📄 My Resume'}
            </button>
          ))}
        </nav>
      </header>

      <main style={S.main}>
        {tab === 'board' && (
          <div>
            <StatsBar jobs={jobs} />
            {/* Controls */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center' }}>
              <input style={{ ...S.input, maxWidth: 260 }} placeholder="🔍 Search jobs..." value={search} onChange={e => setSearch(e.target.value)} />
              <select style={{ ...S.input, width: 'auto' }} value={filter} onChange={e => setFilter(e.target.value as any)}>
                <option value="all">All Statuses</option>
                {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
              <div style={{ marginLeft: 'auto' }}>
                <button style={S.btn('primary')} onClick={() => setShowAddModal(true)}>+ Add Job</button>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div style={{ ...S.card, textAlign: 'center', padding: 60, color: '#555' }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
                <div style={{ fontSize: 16, marginBottom: 8 }}>No jobs found</div>
                <div style={{ fontSize: 13 }}>Add your first job or adjust filters</div>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: 16 }}>
                {filtered.map(job => (
                  <JobCard
                    key={job.id} job={job}
                    onSelect={() => setSelectedJob(job)}
                    onStatusChange={(id, status) => updateJob(id, { status })}
                    onDelete={deleteJob}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'portals' && <PortalsTab />}

        {tab === 'resume' && <ResumeEditor resume={resume} onSave={setResume} />}
      </main>

      {showAddModal && <AddJobModal onAdd={addJob} onClose={() => setShowAddModal(false)} />}
      {selectedJob && (
        <JobDetail
          job={selectedJob} resume={resume}
          onUpdate={updateJob}
          onClose={() => setSelectedJob(null)}
        />
      )}
    </div>
  )
}
