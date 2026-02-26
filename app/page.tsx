'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { FiEdit3, FiSend, FiMail, FiHash, FiSearch, FiPlus, FiArrowLeft, FiCheck, FiX, FiClock, FiFileText, FiMessageSquare, FiTrendingUp, FiTarget, FiAlertCircle, FiChevronDown, FiChevronRight, FiRefreshCw, FiStar, FiBookOpen, FiUsers, FiBarChart2, FiCopy, FiTrash2, FiSettings, FiHome, FiGrid, FiList } from 'react-icons/fi'
import { FaSlack } from 'react-icons/fa'

// ============================================================
// TypeScript Interfaces
// ============================================================

interface GeneratedContent {
  title: string
  meta_description: string
  content: string
  content_type: string
  seo_score: number
  keywords_used: string[]
  keyword_density: string
  word_count: number
  readability_score: string
  trending_angles: string[]
  competitor_insights: string[]
  audience_pain_points: string[]
  suggestions: string[]
  research_summary: string
}

interface Draft {
  id: string
  title: string
  content: string
  content_type: 'blog' | 'social' | 'email'
  meta_description: string
  seo_score: number
  keywords_used: string[]
  status: 'draft' | 'gmail_saved' | 'team_notified'
  created_at: string
  word_count: number
}

// ============================================================
// Constants
// ============================================================

const AGENT_CONTENT_MANAGER = '69a0214326973c6deb9ae2de'
const AGENT_EMAIL_DRAFT = '69a0216ca2c9d4f61dfad0c3'
const AGENT_SLACK = '69a0216d12447d870e62aeb7'

const THEME_VARS = {
  '--background': '0 0% 98%',
  '--foreground': '0 0% 8%',
  '--card': '0 0% 100%',
  '--card-foreground': '0 0% 8%',
  '--primary': '0 0% 8%',
  '--primary-foreground': '0 0% 98%',
  '--secondary': '0 0% 94%',
  '--accent': '0 80% 45%',
  '--muted': '0 0% 92%',
  '--muted-foreground': '0 0% 40%',
  '--border': '0 0% 85%',
} as React.CSSProperties

const TONES = [
  { value: 'professional', label: 'Professional' },
  { value: 'casual', label: 'Casual' },
  { value: 'authoritative', label: 'Authoritative' },
  { value: 'friendly', label: 'Friendly' },
  { value: 'conversational', label: 'Conversational' },
  { value: 'witty', label: 'Witty' },
]

const PLATFORMS = [
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'twitter', label: 'Twitter / X' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'facebook', label: 'Facebook' },
]

// ============================================================
// Sample Data
// ============================================================

const SAMPLE_DRAFTS: Draft[] = [
  {
    id: 'sample-1',
    title: 'The Future of AI in Content Marketing: A Comprehensive Guide',
    content: '## Introduction\n\nArtificial intelligence is reshaping content marketing...\n\n## Key Trends\n\n- **Automated content generation** is becoming mainstream\n- **Personalization at scale** allows brands to tailor messages\n- **Predictive analytics** help anticipate audience needs\n\n## Conclusion\n\nThe integration of AI into content workflows is not optional...',
    content_type: 'blog',
    meta_description: 'Discover how AI is transforming content marketing with automated generation, personalization, and predictive analytics.',
    seo_score: 82,
    keywords_used: ['AI content marketing', 'automated content', 'personalization', 'content strategy'],
    status: 'draft',
    created_at: '2026-02-25T14:30:00Z',
    word_count: 1450,
  },
  {
    id: 'sample-2',
    title: 'Announcing Our Q1 Product Launch',
    content: 'We are excited to announce the launch of our latest product suite. After months of development and testing, we are ready to share our vision with the world.',
    content_type: 'social',
    meta_description: 'Product launch announcement for Q1 2026.',
    seo_score: 68,
    keywords_used: ['product launch', 'innovation', 'Q1 2026'],
    status: 'team_notified',
    created_at: '2026-02-24T09:15:00Z',
    word_count: 280,
  },
  {
    id: 'sample-3',
    title: 'Monthly Newsletter: February Insights',
    content: 'Dear Subscriber,\n\nThis month we bring you curated insights on market trends, product updates, and exclusive tips from our team of experts.\n\n**Highlights:**\n- New feature rollout\n- Industry report summary\n- Upcoming webinar schedule',
    content_type: 'email',
    meta_description: 'February 2026 newsletter with market trends and product updates.',
    seo_score: 74,
    keywords_used: ['newsletter', 'market trends', 'product updates'],
    status: 'gmail_saved',
    created_at: '2026-02-23T16:45:00Z',
    word_count: 650,
  },
]

// ============================================================
// Markdown Renderer
// ============================================================

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1 font-serif" style={{ letterSpacing: '-0.02em' }}>
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1 font-serif" style={{ letterSpacing: '-0.02em' }}>
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2 font-serif" style={{ letterSpacing: '-0.02em' }}>
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm leading-relaxed">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm leading-relaxed">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm leading-relaxed">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

// ============================================================
// Sub-components (internal, no export)
// ============================================================

function ContentTypeBadge({ type }: { type: string }) {
  const styles: Record<string, string> = {
    blog: 'bg-blue-50 text-blue-700 border border-blue-200',
    social: 'bg-purple-50 text-purple-700 border border-purple-200',
    email: 'bg-amber-50 text-amber-700 border border-amber-200',
  }
  const labels: Record<string, string> = {
    blog: 'Blog Post',
    social: 'Social Media',
    email: 'Email Campaign',
  }
  return (
    <span className={`inline-block px-2 py-0.5 text-xs font-medium font-mono ${styles[type] || styles.blog}`} style={{ borderRadius: 0 }}>
      {labels[type] || type}
    </span>
  )
}

function StatusPill({ status }: { status: string }) {
  const styles: Record<string, string> = {
    draft: 'bg-[hsl(0,0%,92%)] text-[hsl(0,0%,40%)]',
    gmail_saved: 'bg-green-50 text-green-700 border border-green-200',
    team_notified: 'bg-blue-50 text-blue-700 border border-blue-200',
  }
  const labels: Record<string, string> = {
    draft: 'Draft',
    gmail_saved: 'Gmail Draft Saved',
    team_notified: 'Team Notified',
  }
  return (
    <span className={`inline-block px-2 py-0.5 text-xs font-medium font-mono ${styles[status] || styles.draft}`} style={{ borderRadius: 0 }}>
      {labels[status] || status}
    </span>
  )
}

function KeywordTag({ keyword, onRemove }: { keyword: string; onRemove?: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-mono bg-[hsl(0,0%,94%)] text-[hsl(0,0%,20%)] border border-[hsl(0,0%,85%)]" style={{ borderRadius: 0 }}>
      <FiHash className="w-3 h-3 text-[hsl(0,80%,45%)]" />
      {keyword}
      {onRemove && (
        <button onClick={onRemove} className="ml-1 hover:text-[hsl(0,80%,45%)] transition-colors">
          <FiX className="w-3 h-3" />
        </button>
      )}
    </span>
  )
}

function SEOScoreCard({ score, keywordDensity, readabilityScore, wordCount }: { score: number; keywordDensity: string; readabilityScore: string; wordCount: number }) {
  const scoreColor = score >= 70 ? 'text-green-600' : score >= 40 ? 'text-amber-600' : 'text-[hsl(0,80%,45%)]'
  const scoreBg = score >= 70 ? 'border-green-300' : score >= 40 ? 'border-amber-300' : 'border-[hsl(0,80%,45%)]'
  return (
    <div className="bg-white border border-[hsl(0,0%,85%)] p-4" style={{ borderRadius: 0 }}>
      <h4 className="text-xs font-medium uppercase tracking-wider text-[hsl(0,0%,40%)] mb-3 font-sans">SEO Analysis</h4>
      <div className="flex items-center gap-4 mb-4">
        <div className={`w-16 h-16 flex items-center justify-center border-2 ${scoreBg}`} style={{ borderRadius: 0 }}>
          <span className={`text-2xl font-bold font-mono ${scoreColor}`}>{score}</span>
        </div>
        <div>
          <p className="text-xs text-[hsl(0,0%,40%)] font-sans">SEO Score</p>
          <p className={`text-sm font-medium ${scoreColor}`}>{score >= 70 ? 'Good' : score >= 40 ? 'Needs Work' : 'Poor'}</p>
        </div>
      </div>
      <div className="space-y-3">
        <div className="flex justify-between items-center text-sm">
          <span className="text-[hsl(0,0%,40%)] font-sans">Keyword Density</span>
          <span className="font-mono font-medium">{keywordDensity}</span>
        </div>
        <div className="w-full h-px bg-[hsl(0,0%,90%)]" />
        <div className="flex justify-between items-center text-sm">
          <span className="text-[hsl(0,0%,40%)] font-sans">Readability</span>
          <span className="font-mono font-medium">{readabilityScore}</span>
        </div>
        <div className="w-full h-px bg-[hsl(0,0%,90%)]" />
        <div className="flex justify-between items-center text-sm">
          <span className="text-[hsl(0,0%,40%)] font-sans">Word Count</span>
          <span className="font-mono font-medium">{wordCount}</span>
        </div>
      </div>
    </div>
  )
}

function SkeletonLoader() {
  return (
    <div className="space-y-6 p-8">
      <div className="flex items-center gap-3 mb-6">
        <FiRefreshCw className="w-5 h-5 text-[hsl(0,80%,45%)] animate-spin" />
        <p className="text-sm text-[hsl(0,0%,40%)] font-sans">Researching and writing your content...</p>
      </div>
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-[hsl(0,0%,92%)] w-3/4" style={{ borderRadius: 0 }} />
        <div className="h-4 bg-[hsl(0,0%,92%)] w-full" style={{ borderRadius: 0 }} />
        <div className="h-4 bg-[hsl(0,0%,92%)] w-5/6" style={{ borderRadius: 0 }} />
        <div className="h-4 bg-[hsl(0,0%,92%)] w-2/3" style={{ borderRadius: 0 }} />
        <div className="h-px bg-[hsl(0,0%,90%)]" />
        <div className="h-4 bg-[hsl(0,0%,92%)] w-full" style={{ borderRadius: 0 }} />
        <div className="h-4 bg-[hsl(0,0%,92%)] w-4/5" style={{ borderRadius: 0 }} />
        <div className="h-4 bg-[hsl(0,0%,92%)] w-3/4" style={{ borderRadius: 0 }} />
        <div className="h-4 bg-[hsl(0,0%,92%)] w-full" style={{ borderRadius: 0 }} />
        <div className="h-px bg-[hsl(0,0%,90%)]" />
        <div className="grid grid-cols-2 gap-4">
          <div className="h-20 bg-[hsl(0,0%,92%)]" style={{ borderRadius: 0 }} />
          <div className="h-20 bg-[hsl(0,0%,92%)]" style={{ borderRadius: 0 }} />
        </div>
      </div>
    </div>
  )
}

function CollapsibleSection({ title, icon, children, defaultOpen = false }: { title: string; icon: React.ReactNode; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border border-[hsl(0,0%,85%)]" style={{ borderRadius: 0 }}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-[hsl(0,0%,96%)] transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-sm font-medium font-sans">{title}</span>
        </div>
        {open ? <FiChevronDown className="w-4 h-4 text-[hsl(0,0%,40%)]" /> : <FiChevronRight className="w-4 h-4 text-[hsl(0,0%,40%)]" />}
      </button>
      {open && <div className="px-4 pb-4 border-t border-[hsl(0,0%,90%)]">{children}</div>}
    </div>
  )
}

function InlineMessage({ type, message }: { type: 'success' | 'error'; message: string }) {
  return (
    <div className={`flex items-center gap-2 px-3 py-2 text-sm mt-2 ${type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`} style={{ borderRadius: 0 }}>
      {type === 'success' ? <FiCheck className="w-4 h-4 flex-shrink-0" /> : <FiAlertCircle className="w-4 h-4 flex-shrink-0" />}
      <span>{message}</span>
    </div>
  )
}

// ============================================================
// ErrorBoundary
// ============================================================

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[hsl(0,0%,98%)] text-[hsl(0,0%,8%)]">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2 font-serif">Something went wrong</h2>
            <p className="text-[hsl(0,0%,40%)] mb-4 text-sm font-sans">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-[hsl(0,0%,8%)] text-[hsl(0,0%,98%)] text-sm font-sans"
              style={{ borderRadius: 0 }}
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// Main Page Component
// ============================================================

export default function Page() {
  // Navigation
  const [currentScreen, setCurrentScreen] = useState<'dashboard' | 'brief' | 'review' | 'history'>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // Sample data toggle
  const [showSampleData, setShowSampleData] = useState(false)

  // Content generation form
  const [contentType, setContentType] = useState<'blog' | 'social' | 'email'>('blog')
  const [topic, setTopic] = useState('')
  const [audience, setAudience] = useState('')
  const [tone, setTone] = useState('professional')
  const [keywords, setKeywords] = useState<string[]>([])
  const [keywordInput, setKeywordInput] = useState('')
  const [platform, setPlatform] = useState('linkedin')
  const [instructions, setInstructions] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationError, setGenerationError] = useState<string | null>(null)

  // Generated content
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent | null>(null)
  const [editedContent, setEditedContent] = useState('')
  const [editedTitle, setEditedTitle] = useState('')

  // Draft history
  const [drafts, setDrafts] = useState<Draft[]>([])
  const [draftFilter, setDraftFilter] = useState<'all' | 'blog' | 'social' | 'email'>('all')
  const [draftStatusFilter, setDraftStatusFilter] = useState<'all' | 'draft' | 'gmail_saved' | 'team_notified'>('all')
  const [draftSearch, setDraftSearch] = useState('')

  // Action states
  const [isSavingGmail, setIsSavingGmail] = useState(false)
  const [isNotifyingSlack, setIsNotifyingSlack] = useState(false)
  const [gmailResult, setGmailResult] = useState<{ status: string; message: string } | null>(null)
  const [slackResult, setSlackResult] = useState<{ status: string; message: string } | null>(null)

  // Modal states for Gmail/Slack inputs
  const [showGmailForm, setShowGmailForm] = useState(false)
  const [showSlackForm, setShowSlackForm] = useState(false)
  const [recipientEmail, setRecipientEmail] = useState('')
  const [emailSubject, setEmailSubject] = useState('')
  const [slackChannel, setSlackChannel] = useState('')
  const [slackMessage, setSlackMessage] = useState('')

  // Active agent tracking
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Ref for content textarea
  const contentEditRef = useRef<HTMLTextAreaElement>(null)

  // Date formatting using state to avoid hydration mismatch
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])

  const formatDate = useCallback((dateStr: string) => {
    if (!mounted) return ''
    try {
      const d = new Date(dateStr)
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    } catch {
      return dateStr
    }
  }, [mounted])

  // Get visible drafts (sample or real)
  const visibleDrafts = showSampleData ? [...SAMPLE_DRAFTS, ...drafts] : drafts

  // Filtered drafts
  const filteredDrafts = visibleDrafts.filter(d => {
    if (draftFilter !== 'all' && d.content_type !== draftFilter) return false
    if (draftStatusFilter !== 'all' && d.status !== draftStatusFilter) return false
    if (draftSearch && !d.title.toLowerCase().includes(draftSearch.toLowerCase())) return false
    return true
  })

  // ============================================================
  // Agent Handlers
  // ============================================================

  const handleGenerateContent = useCallback(async () => {
    if (!topic.trim()) {
      setGenerationError('Please enter a topic or title for your content.')
      return
    }
    setIsGenerating(true)
    setGenerationError(null)
    setActiveAgentId(AGENT_CONTENT_MANAGER)

    const typeLabel = contentType === 'blog' ? 'blog post' : contentType === 'social' ? 'social media post' : 'email campaign'
    const message = `Generate a ${typeLabel} about: ${topic}.
Target Audience: ${audience || 'General professional audience'}
Tone: ${tone}
Keywords: ${keywords.length > 0 ? keywords.join(', ') : 'auto-detect'}
${contentType === 'social' ? `Platform: ${platform}` : ''}
${instructions ? `Special Instructions: ${instructions}` : ''}`.trim()

    try {
      const result = await callAIAgent(message, AGENT_CONTENT_MANAGER)

      if (result.success && result.response?.result) {
        const r = result.response.result
        const content: GeneratedContent = {
          title: r.title ?? topic,
          meta_description: r.meta_description ?? '',
          content: r.content ?? '',
          content_type: r.content_type ?? contentType,
          seo_score: typeof r.seo_score === 'number' ? r.seo_score : 0,
          keywords_used: Array.isArray(r.keywords_used) ? r.keywords_used : [],
          keyword_density: r.keyword_density ?? 'N/A',
          word_count: typeof r.word_count === 'number' ? r.word_count : 0,
          readability_score: r.readability_score ?? 'N/A',
          trending_angles: Array.isArray(r.trending_angles) ? r.trending_angles : [],
          competitor_insights: Array.isArray(r.competitor_insights) ? r.competitor_insights : [],
          audience_pain_points: Array.isArray(r.audience_pain_points) ? r.audience_pain_points : [],
          suggestions: Array.isArray(r.suggestions) ? r.suggestions : [],
          research_summary: r.research_summary ?? '',
        }
        setGeneratedContent(content)
        setEditedContent(content.content)
        setEditedTitle(content.title)
        setCurrentScreen('review')
      } else {
        setGenerationError(result.error || 'Failed to generate content. Please try again.')
      }
    } catch (err) {
      setGenerationError('An unexpected error occurred. Please try again.')
    }

    setIsGenerating(false)
    setActiveAgentId(null)
  }, [topic, audience, tone, keywords, contentType, platform, instructions])

  const handleSaveToGmail = useCallback(async () => {
    if (!generatedContent || !recipientEmail.trim()) return
    setIsSavingGmail(true)
    setGmailResult(null)
    setActiveAgentId(AGENT_EMAIL_DRAFT)

    const message = `Create a Gmail draft with the following details:
To: ${recipientEmail}
Subject: ${emailSubject || editedTitle || generatedContent.title}
Body: ${editedContent || generatedContent.content}`

    try {
      const result = await callAIAgent(message, AGENT_EMAIL_DRAFT)

      if (result.success) {
        const r = result.response?.result
        setGmailResult({
          status: 'success',
          message: r?.message ?? 'Gmail draft saved successfully!',
        })
        updateDraftStatus('gmail_saved')
      } else {
        setGmailResult({
          status: 'error',
          message: result.error || 'Failed to save Gmail draft.',
        })
      }
    } catch {
      setGmailResult({ status: 'error', message: 'An unexpected error occurred.' })
    }

    setIsSavingGmail(false)
    setActiveAgentId(null)
  }, [generatedContent, recipientEmail, emailSubject, editedTitle, editedContent])

  const handleNotifySlack = useCallback(async () => {
    if (!generatedContent || !slackChannel.trim()) return
    setIsNotifyingSlack(true)
    setSlackResult(null)
    setActiveAgentId(AGENT_SLACK)

    const notifMessage = slackMessage || `New ${generatedContent.content_type || contentType} content ready for review: "${editedTitle || generatedContent.title}". SEO Score: ${generatedContent.seo_score}/100.`

    const message = `Send a Slack notification to channel ${slackChannel} with the following message:
${notifMessage}
Content Title: ${editedTitle || generatedContent.title}
Content Type: ${generatedContent.content_type || contentType}
Status: Ready for Review`

    try {
      const result = await callAIAgent(message, AGENT_SLACK)

      if (result.success) {
        const r = result.response?.result
        setSlackResult({
          status: 'success',
          message: r?.message ?? 'Slack notification sent!',
        })
        updateDraftStatus('team_notified')
      } else {
        setSlackResult({
          status: 'error',
          message: result.error || 'Failed to send Slack notification.',
        })
      }
    } catch {
      setSlackResult({ status: 'error', message: 'An unexpected error occurred.' })
    }

    setIsNotifyingSlack(false)
    setActiveAgentId(null)
  }, [generatedContent, slackChannel, slackMessage, editedTitle, contentType])

  const saveDraft = useCallback(() => {
    if (!generatedContent) return
    const draft: Draft = {
      id: `draft-${Date.now()}`,
      title: editedTitle || generatedContent.title,
      content: editedContent || generatedContent.content,
      content_type: (generatedContent.content_type as Draft['content_type']) || contentType,
      meta_description: generatedContent.meta_description,
      seo_score: generatedContent.seo_score,
      keywords_used: generatedContent.keywords_used,
      status: 'draft',
      created_at: new Date().toISOString(),
      word_count: generatedContent.word_count,
    }
    setDrafts(prev => [draft, ...prev])
    return draft.id
  }, [generatedContent, editedTitle, editedContent, contentType])

  const updateDraftStatus = useCallback((status: Draft['status']) => {
    if (!generatedContent) return
    setDrafts(prev => {
      const existing = prev.find(d => d.title === (editedTitle || generatedContent.title))
      if (existing) {
        return prev.map(d => d.id === existing.id ? { ...d, status } : d)
      }
      // Auto-save as draft first then update status
      const newDraft: Draft = {
        id: `draft-${Date.now()}`,
        title: editedTitle || generatedContent.title,
        content: editedContent || generatedContent.content,
        content_type: (generatedContent.content_type as Draft['content_type']) || contentType,
        meta_description: generatedContent.meta_description,
        seo_score: generatedContent.seo_score,
        keywords_used: generatedContent.keywords_used,
        status,
        created_at: new Date().toISOString(),
        word_count: generatedContent.word_count,
      }
      return [newDraft, ...prev]
    })
  }, [generatedContent, editedTitle, editedContent, contentType])

  const deleteDraft = useCallback((id: string) => {
    setDrafts(prev => prev.filter(d => d.id !== id))
  }, [])

  const viewDraft = useCallback((draft: Draft) => {
    const content: GeneratedContent = {
      title: draft.title,
      meta_description: draft.meta_description,
      content: draft.content,
      content_type: draft.content_type,
      seo_score: draft.seo_score,
      keywords_used: draft.keywords_used,
      keyword_density: 'N/A',
      word_count: draft.word_count,
      readability_score: 'N/A',
      trending_angles: [],
      competitor_insights: [],
      audience_pain_points: [],
      suggestions: [],
      research_summary: '',
    }
    setGeneratedContent(content)
    setEditedContent(content.content)
    setEditedTitle(content.title)
    setCurrentScreen('review')
  }, [])

  const handleKeywordAdd = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && keywordInput.trim()) {
      e.preventDefault()
      if (!keywords.includes(keywordInput.trim())) {
        setKeywords(prev => [...prev, keywordInput.trim()])
      }
      setKeywordInput('')
    }
  }, [keywordInput, keywords])

  const removeKeyword = useCallback((kw: string) => {
    setKeywords(prev => prev.filter(k => k !== kw))
  }, [])

  const resetForm = useCallback(() => {
    setTopic('')
    setAudience('')
    setTone('professional')
    setKeywords([])
    setKeywordInput('')
    setPlatform('linkedin')
    setInstructions('')
    setGeneratedContent(null)
    setEditedContent('')
    setEditedTitle('')
    setGenerationError(null)
    setGmailResult(null)
    setSlackResult(null)
    setShowGmailForm(false)
    setShowSlackForm(false)
    setRecipientEmail('')
    setEmailSubject('')
    setSlackChannel('')
    setSlackMessage('')
  }, [])

  const startNewContent = useCallback((type: 'blog' | 'social' | 'email') => {
    resetForm()
    setContentType(type)
    setCurrentScreen('brief')
  }, [resetForm])

  // ============================================================
  // Screen: Sidebar
  // ============================================================

  function renderSidebar() {
    const navItems = [
      { key: 'dashboard' as const, label: 'Content Workspace', icon: <FiHome className="w-4 h-4" /> },
      { key: 'history' as const, label: 'Draft History', icon: <FiClock className="w-4 h-4" /> },
    ]

    return (
      <div className="w-56 min-h-screen bg-white border-r border-[hsl(0,0%,85%)] flex flex-col flex-shrink-0">
        {/* Logo */}
        <div className="px-5 py-6 border-b border-[hsl(0,0%,85%)]">
          <h1 className="text-xl font-bold font-serif" style={{ letterSpacing: '-0.02em', color: 'hsl(0,0%,8%)' }}>
            Content Studio
          </h1>
          <p className="text-xs text-[hsl(0,0%,40%)] font-sans mt-1">AI-Powered Content Creation</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(item => (
            <button
              key={item.key}
              onClick={() => setCurrentScreen(item.key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-sans transition-colors text-left ${currentScreen === item.key || (item.key === 'dashboard' && (currentScreen === 'brief' || currentScreen === 'review')) ? 'bg-[hsl(0,0%,8%)] text-[hsl(0,0%,98%)]' : 'text-[hsl(0,0%,30%)] hover:bg-[hsl(0,0%,94%)]'}`}
              style={{ borderRadius: 0 }}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        {/* Agent Status */}
        <div className="px-4 py-4 border-t border-[hsl(0,0%,85%)]">
          <p className="text-xs font-medium uppercase tracking-wider text-[hsl(0,0%,40%)] mb-3 font-sans">Agents</p>
          <div className="space-y-2">
            {[
              { id: AGENT_CONTENT_MANAGER, name: 'Content Manager', purpose: 'Research + Writing' },
              { id: AGENT_EMAIL_DRAFT, name: 'Email Draft', purpose: 'Gmail Integration' },
              { id: AGENT_SLACK, name: 'Slack Notify', purpose: 'Team Notifications' },
            ].map(agent => (
              <div key={agent.id} className="flex items-center gap-2">
                <div className={`w-1.5 h-1.5 flex-shrink-0 ${activeAgentId === agent.id ? 'bg-[hsl(0,80%,45%)] animate-pulse' : 'bg-green-500'}`} style={{ borderRadius: 0 }} />
                <div className="min-w-0">
                  <p className="text-xs font-medium truncate font-sans" style={{ color: 'hsl(0,0%,8%)' }}>{agent.name}</p>
                  <p className="text-[10px] text-[hsl(0,0%,50%)] truncate font-sans">{agent.purpose}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  // ============================================================
  // Screen: Dashboard
  // ============================================================

  function renderDashboard() {
    const recentDrafts = filteredDrafts.slice(0, 5)

    return (
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold font-serif" style={{ letterSpacing: '-0.02em', color: 'hsl(0,0%,8%)' }}>
                Content Workspace
              </h2>
              <p className="text-sm text-[hsl(0,0%,40%)] font-sans mt-1" style={{ lineHeight: 1.7 }}>
                Create, review, and distribute your content from one place.
              </p>
            </div>
            {/* Sample Data Toggle */}
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <span className="text-xs font-medium text-[hsl(0,0%,40%)] font-sans">Sample Data</span>
              <div
                className={`relative w-9 h-5 transition-colors ${showSampleData ? 'bg-[hsl(0,0%,8%)]' : 'bg-[hsl(0,0%,85%)]'}`}
                style={{ borderRadius: 0 }}
                onClick={() => setShowSampleData(!showSampleData)}
              >
                <div
                  className={`absolute top-0.5 w-4 h-4 bg-white transition-transform ${showSampleData ? 'translate-x-4' : 'translate-x-0.5'}`}
                  style={{ borderRadius: 0 }}
                />
              </div>
            </label>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Left: New Content */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-sm font-medium uppercase tracking-wider text-[hsl(0,0%,40%)] font-sans mb-2">
                New Content
              </h3>

              {/* Content Type Cards */}
              {[
                { type: 'blog' as const, icon: <FiBookOpen className="w-5 h-5" />, label: 'Blog Post', desc: 'Long-form articles with SEO optimization' },
                { type: 'social' as const, icon: <FiMessageSquare className="w-5 h-5" />, label: 'Social Media', desc: 'Platform-specific posts for engagement' },
                { type: 'email' as const, icon: <FiMail className="w-5 h-5" />, label: 'Email Campaign', desc: 'Newsletters and promotional emails' },
              ].map(card => (
                <button
                  key={card.type}
                  onClick={() => startNewContent(card.type)}
                  className="w-full text-left bg-white border border-[hsl(0,0%,85%)] p-5 hover:border-[hsl(0,0%,40%)] transition-colors group"
                  style={{ borderRadius: 0 }}
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-[hsl(0,0%,94%)] text-[hsl(0,0%,30%)] group-hover:bg-[hsl(0,0%,8%)] group-hover:text-white transition-colors" style={{ borderRadius: 0 }}>
                      {card.icon}
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm font-serif" style={{ letterSpacing: '-0.02em', color: 'hsl(0,0%,8%)' }}>
                        {card.label}
                      </h4>
                      <p className="text-xs text-[hsl(0,0%,50%)] mt-1 font-sans" style={{ lineHeight: 1.7 }}>
                        {card.desc}
                      </p>
                    </div>
                    <FiChevronRight className="w-4 h-4 text-[hsl(0,0%,70%)] ml-auto mt-1 group-hover:text-[hsl(0,0%,30%)] transition-colors" />
                  </div>
                </button>
              ))}
            </div>

            {/* Right: Recent Drafts */}
            <div className="lg:col-span-3">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium uppercase tracking-wider text-[hsl(0,0%,40%)] font-sans">
                  Recent Drafts
                </h3>
                {visibleDrafts.length > 0 && (
                  <button
                    onClick={() => setCurrentScreen('history')}
                    className="text-xs text-[hsl(0,80%,45%)] hover:underline font-sans"
                  >
                    View all
                  </button>
                )}
              </div>

              {/* Search */}
              <div className="relative mb-3">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(0,0%,60%)]" />
                <input
                  type="text"
                  placeholder="Search drafts..."
                  value={draftSearch}
                  onChange={(e) => setDraftSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm font-sans bg-white border border-[hsl(0,0%,85%)] focus:outline-none focus:border-[hsl(0,0%,40%)]"
                  style={{ borderRadius: 0 }}
                />
              </div>

              {/* Drafts list */}
              <div className="bg-white border border-[hsl(0,0%,85%)]" style={{ borderRadius: 0 }}>
                {recentDrafts.length === 0 ? (
                  <div className="p-8 text-center">
                    <FiFileText className="w-8 h-8 text-[hsl(0,0%,80%)] mx-auto mb-3" />
                    <p className="text-sm text-[hsl(0,0%,50%)] font-sans">
                      {showSampleData ? 'No drafts match your search.' : 'No drafts yet. Create your first piece of content.'}
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[hsl(0,0%,92%)]">
                    {recentDrafts.map(draft => (
                      <button
                        key={draft.id}
                        onClick={() => viewDraft(draft)}
                        className="w-full text-left px-4 py-3 hover:bg-[hsl(0,0%,97%)] transition-colors"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium truncate font-serif" style={{ letterSpacing: '-0.02em', color: 'hsl(0,0%,8%)' }}>
                              {draft.title}
                            </p>
                            <div className="flex items-center gap-2 mt-1.5">
                              <ContentTypeBadge type={draft.content_type} />
                              <StatusPill status={draft.status} />
                              {mounted && (
                                <span className="text-[10px] text-[hsl(0,0%,55%)] font-mono">
                                  {formatDate(draft.created_at)}
                                </span>
                              )}
                            </div>
                          </div>
                          <FiChevronRight className="w-4 h-4 text-[hsl(0,0%,70%)] mt-1 flex-shrink-0" />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ============================================================
  // Screen: Brief Form
  // ============================================================

  function renderBriefForm() {
    if (isGenerating) {
      return (
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-2xl mx-auto px-6 py-8">
            <SkeletonLoader />
          </div>
        </div>
      )
    }

    return (
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto px-6 py-8">
          {/* Back button */}
          <button
            onClick={() => { resetForm(); setCurrentScreen('dashboard') }}
            className="flex items-center gap-2 text-sm text-[hsl(0,0%,40%)] hover:text-[hsl(0,0%,8%)] mb-6 font-sans transition-colors"
          >
            <FiArrowLeft className="w-4 h-4" /> Back to Workspace
          </button>

          <h2 className="text-2xl font-bold font-serif mb-1" style={{ letterSpacing: '-0.02em', color: 'hsl(0,0%,8%)' }}>
            Content Brief
          </h2>
          <p className="text-sm text-[hsl(0,0%,40%)] font-sans mb-6" style={{ lineHeight: 1.7 }}>
            Define your content requirements. Our AI will research your topic, analyze competitors, and generate optimized content.
          </p>

          {/* Content type toggle */}
          <div className="mb-6">
            <label className="block text-xs font-medium uppercase tracking-wider text-[hsl(0,0%,40%)] mb-2 font-sans">
              Content Type
            </label>
            <div className="flex border border-[hsl(0,0%,85%)]" style={{ borderRadius: 0 }}>
              {[
                { type: 'blog' as const, label: 'Blog Post', icon: <FiBookOpen className="w-4 h-4" /> },
                { type: 'social' as const, label: 'Social Media', icon: <FiMessageSquare className="w-4 h-4" /> },
                { type: 'email' as const, label: 'Email Campaign', icon: <FiMail className="w-4 h-4" /> },
              ].map(item => (
                <button
                  key={item.type}
                  onClick={() => setContentType(item.type)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-sans transition-colors ${contentType === item.type ? 'bg-[hsl(0,0%,8%)] text-[hsl(0,0%,98%)]' : 'bg-white text-[hsl(0,0%,40%)] hover:bg-[hsl(0,0%,96%)]'}`}
                  style={{ borderRadius: 0 }}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Topic */}
          <div className="mb-5">
            <label className="block text-xs font-medium uppercase tracking-wider text-[hsl(0,0%,40%)] mb-2 font-sans">
              Topic / Title *
            </label>
            <input
              type="text"
              placeholder="e.g., The Future of Remote Work in 2026"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-3 py-2.5 text-sm font-sans bg-white border border-[hsl(0,0%,85%)] focus:outline-none focus:border-[hsl(0,0%,40%)]"
              style={{ borderRadius: 0 }}
            />
          </div>

          {/* Audience */}
          <div className="mb-5">
            <label className="block text-xs font-medium uppercase tracking-wider text-[hsl(0,0%,40%)] mb-2 font-sans">
              Target Audience
            </label>
            <textarea
              placeholder="e.g., Marketing managers at mid-size B2B SaaS companies, 30-45 years old, focused on growth metrics"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              rows={3}
              className="w-full px-3 py-2.5 text-sm font-sans bg-white border border-[hsl(0,0%,85%)] focus:outline-none focus:border-[hsl(0,0%,40%)] resize-none"
              style={{ borderRadius: 0, lineHeight: 1.7 }}
            />
          </div>

          {/* Tone */}
          <div className="mb-5">
            <label className="block text-xs font-medium uppercase tracking-wider text-[hsl(0,0%,40%)] mb-2 font-sans">
              Tone
            </label>
            <div className="relative">
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full px-3 py-2.5 text-sm font-sans bg-white border border-[hsl(0,0%,85%)] focus:outline-none focus:border-[hsl(0,0%,40%)] appearance-none cursor-pointer"
                style={{ borderRadius: 0 }}
              >
                {TONES.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
              <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(0,0%,50%)] pointer-events-none" />
            </div>
          </div>

          {/* Keywords */}
          <div className="mb-5">
            <label className="block text-xs font-medium uppercase tracking-wider text-[hsl(0,0%,40%)] mb-2 font-sans">
              Keywords
            </label>
            <input
              type="text"
              placeholder="Type a keyword and press Enter"
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              onKeyDown={handleKeywordAdd}
              className="w-full px-3 py-2.5 text-sm font-sans bg-white border border-[hsl(0,0%,85%)] focus:outline-none focus:border-[hsl(0,0%,40%)]"
              style={{ borderRadius: 0 }}
            />
            {keywords.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {keywords.map(kw => (
                  <KeywordTag key={kw} keyword={kw} onRemove={() => removeKeyword(kw)} />
                ))}
              </div>
            )}
          </div>

          {/* Platform (social only) */}
          {contentType === 'social' && (
            <div className="mb-5">
              <label className="block text-xs font-medium uppercase tracking-wider text-[hsl(0,0%,40%)] mb-2 font-sans">
                Platform
              </label>
              <div className="grid grid-cols-2 gap-2">
                {PLATFORMS.map(p => (
                  <button
                    key={p.value}
                    onClick={() => setPlatform(p.value)}
                    className={`py-2 px-3 text-sm font-sans border transition-colors ${platform === p.value ? 'bg-[hsl(0,0%,8%)] text-white border-[hsl(0,0%,8%)]' : 'bg-white text-[hsl(0,0%,40%)] border-[hsl(0,0%,85%)] hover:border-[hsl(0,0%,60%)]'}`}
                    style={{ borderRadius: 0 }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Special Instructions */}
          <div className="mb-6">
            <label className="block text-xs font-medium uppercase tracking-wider text-[hsl(0,0%,40%)] mb-2 font-sans">
              Special Instructions
            </label>
            <textarea
              placeholder="Any specific requirements, links to include, CTAs, or structural preferences..."
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={3}
              className="w-full px-3 py-2.5 text-sm font-sans bg-white border border-[hsl(0,0%,85%)] focus:outline-none focus:border-[hsl(0,0%,40%)] resize-none"
              style={{ borderRadius: 0, lineHeight: 1.7 }}
            />
          </div>

          {/* Error message */}
          {generationError && (
            <InlineMessage type="error" message={generationError} />
          )}

          {/* Generate button */}
          <button
            onClick={handleGenerateContent}
            disabled={!topic.trim() || isGenerating}
            className="w-full py-3 text-sm font-medium font-sans bg-[hsl(0,0%,8%)] text-[hsl(0,0%,98%)] hover:bg-[hsl(0,0%,15%)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            style={{ borderRadius: 0 }}
          >
            <FiEdit3 className="w-4 h-4" />
            Generate Content
          </button>
        </div>
      </div>
    )
  }

  // ============================================================
  // Screen: Content Review
  // ============================================================

  function renderContentReview() {
    if (!generatedContent) {
      return (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-sm text-[hsl(0,0%,40%)] font-sans">No content to review.</p>
        </div>
      )
    }

    const gc = generatedContent

    return (
      <div className="flex-1 overflow-hidden flex">
        {/* Left Panel - Content */}
        <div className="flex-1 overflow-y-auto border-r border-[hsl(0,0%,85%)]" style={{ flex: '0 0 65%' }}>
          <div className="p-6">
            {/* Back button */}
            <button
              onClick={() => setCurrentScreen('brief')}
              className="flex items-center gap-2 text-sm text-[hsl(0,0%,40%)] hover:text-[hsl(0,0%,8%)] mb-6 font-sans transition-colors"
            >
              <FiArrowLeft className="w-4 h-4" /> Edit Brief
            </button>

            {/* Content type badge */}
            <div className="mb-3">
              <ContentTypeBadge type={gc.content_type || contentType} />
            </div>

            {/* Title (editable) */}
            <div className="mb-4">
              <label className="block text-[10px] font-medium uppercase tracking-wider text-[hsl(0,0%,50%)] mb-1 font-sans">
                Title
              </label>
              <input
                type="text"
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                className="w-full text-2xl font-bold font-serif bg-transparent border-b border-dashed border-[hsl(0,0%,85%)] focus:border-[hsl(0,0%,40%)] focus:outline-none pb-1"
                style={{ letterSpacing: '-0.02em', color: 'hsl(0,0%,8%)' }}
              />
            </div>

            {/* Meta description */}
            {gc.meta_description && (
              <div className="mb-6 p-3 bg-[hsl(0,0%,96%)] border-l-2 border-[hsl(0,80%,45%)]">
                <p className="text-[10px] font-medium uppercase tracking-wider text-[hsl(0,0%,50%)] mb-1 font-sans">
                  Meta Description
                </p>
                <p className="text-sm text-[hsl(0,0%,30%)] font-sans" style={{ lineHeight: 1.7 }}>
                  {gc.meta_description}
                </p>
              </div>
            )}

            {/* Content (editable textarea) */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <label className="text-[10px] font-medium uppercase tracking-wider text-[hsl(0,0%,50%)] font-sans">
                  Content
                </label>
                <button
                  onClick={() => {
                    if (typeof navigator !== 'undefined' && navigator.clipboard) {
                      navigator.clipboard.writeText(editedContent)
                    }
                  }}
                  className="flex items-center gap-1 text-xs text-[hsl(0,0%,50%)] hover:text-[hsl(0,0%,8%)] transition-colors font-sans"
                >
                  <FiCopy className="w-3 h-3" /> Copy
                </button>
              </div>
              <textarea
                ref={contentEditRef}
                value={editedContent}
                onChange={(e) => setEditedContent(e.target.value)}
                rows={20}
                className="w-full px-4 py-3 text-sm font-sans bg-white border border-[hsl(0,0%,85%)] focus:outline-none focus:border-[hsl(0,0%,40%)] resize-y"
                style={{ borderRadius: 0, lineHeight: 1.7 }}
              />
            </div>

            {/* Rendered preview */}
            {editedContent && (
              <div className="mb-6">
                <p className="text-[10px] font-medium uppercase tracking-wider text-[hsl(0,0%,50%)] mb-2 font-sans">
                  Preview
                </p>
                <div className="p-4 bg-white border border-[hsl(0,0%,85%)]" style={{ borderRadius: 0, lineHeight: 1.7 }}>
                  {renderMarkdown(editedContent)}
                </div>
              </div>
            )}

            {/* Research Summary */}
            {gc.research_summary && (
              <div className="mb-6">
                <p className="text-[10px] font-medium uppercase tracking-wider text-[hsl(0,0%,50%)] mb-2 font-sans">
                  Research Summary
                </p>
                <div className="p-4 bg-[hsl(0,0%,97%)] border border-[hsl(0,0%,88%)]" style={{ borderRadius: 0, lineHeight: 1.7 }}>
                  {renderMarkdown(gc.research_summary)}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar - SEO & Actions */}
        <div className="overflow-y-auto" style={{ flex: '0 0 35%' }}>
          <div className="p-5 space-y-4">
            {/* SEO Score */}
            <SEOScoreCard
              score={gc.seo_score}
              keywordDensity={gc.keyword_density}
              readabilityScore={gc.readability_score}
              wordCount={gc.word_count}
            />

            {/* Keywords used */}
            {(gc.keywords_used?.length ?? 0) > 0 && (
              <div className="bg-white border border-[hsl(0,0%,85%)] p-4" style={{ borderRadius: 0 }}>
                <h4 className="text-xs font-medium uppercase tracking-wider text-[hsl(0,0%,40%)] mb-3 font-sans">
                  Keywords Used
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {Array.isArray(gc.keywords_used) && gc.keywords_used.map((kw, i) => (
                    <KeywordTag key={i} keyword={kw} />
                  ))}
                </div>
              </div>
            )}

            {/* Research Insights */}
            <div className="space-y-2">
              {(gc.trending_angles?.length ?? 0) > 0 && (
                <CollapsibleSection title="Trending Angles" icon={<FiTrendingUp className="w-4 h-4 text-[hsl(0,80%,45%)]" />}>
                  <ul className="mt-2 space-y-1.5">
                    {Array.isArray(gc.trending_angles) && gc.trending_angles.map((angle, i) => (
                      <li key={i} className="text-sm text-[hsl(0,0%,30%)] font-sans flex items-start gap-2" style={{ lineHeight: 1.7 }}>
                        <span className="text-[hsl(0,80%,45%)] mt-1 flex-shrink-0">--</span>
                        {angle}
                      </li>
                    ))}
                  </ul>
                </CollapsibleSection>
              )}

              {(gc.competitor_insights?.length ?? 0) > 0 && (
                <CollapsibleSection title="Competitor Insights" icon={<FiBarChart2 className="w-4 h-4 text-[hsl(0,80%,45%)]" />}>
                  <ul className="mt-2 space-y-1.5">
                    {Array.isArray(gc.competitor_insights) && gc.competitor_insights.map((insight, i) => (
                      <li key={i} className="text-sm text-[hsl(0,0%,30%)] font-sans flex items-start gap-2" style={{ lineHeight: 1.7 }}>
                        <span className="text-[hsl(0,80%,45%)] mt-1 flex-shrink-0">--</span>
                        {insight}
                      </li>
                    ))}
                  </ul>
                </CollapsibleSection>
              )}

              {(gc.audience_pain_points?.length ?? 0) > 0 && (
                <CollapsibleSection title="Audience Pain Points" icon={<FiTarget className="w-4 h-4 text-[hsl(0,80%,45%)]" />}>
                  <ul className="mt-2 space-y-1.5">
                    {Array.isArray(gc.audience_pain_points) && gc.audience_pain_points.map((point, i) => (
                      <li key={i} className="text-sm text-[hsl(0,0%,30%)] font-sans flex items-start gap-2" style={{ lineHeight: 1.7 }}>
                        <span className="text-[hsl(0,80%,45%)] mt-1 flex-shrink-0">--</span>
                        {point}
                      </li>
                    ))}
                  </ul>
                </CollapsibleSection>
              )}

              {(gc.suggestions?.length ?? 0) > 0 && (
                <CollapsibleSection title="Improvement Suggestions" icon={<FiStar className="w-4 h-4 text-[hsl(0,80%,45%)]" />} defaultOpen>
                  <ul className="mt-2 space-y-1.5">
                    {Array.isArray(gc.suggestions) && gc.suggestions.map((sug, i) => (
                      <li key={i} className="text-sm text-[hsl(0,0%,30%)] font-sans flex items-start gap-2" style={{ lineHeight: 1.7 }}>
                        <span className="text-[hsl(0,80%,45%)] mt-1 flex-shrink-0">--</span>
                        {sug}
                      </li>
                    ))}
                  </ul>
                </CollapsibleSection>
              )}
            </div>

            {/* Divider */}
            <div className="h-px bg-[hsl(0,0%,88%)]" />

            {/* Action Buttons */}
            <div className="space-y-3">
              <p className="text-xs font-medium uppercase tracking-wider text-[hsl(0,0%,40%)] font-sans">Actions</p>

              {/* Save Draft */}
              <button
                onClick={() => {
                  saveDraft()
                  setGmailResult(null)
                  setSlackResult(null)
                }}
                className="w-full py-2.5 text-sm font-sans border border-[hsl(0,0%,85%)] bg-white text-[hsl(0,0%,8%)] hover:bg-[hsl(0,0%,94%)] transition-colors flex items-center justify-center gap-2"
                style={{ borderRadius: 0 }}
              >
                <FiFileText className="w-4 h-4" /> Save to Drafts
              </button>

              {/* Gmail Draft */}
              <button
                onClick={() => {
                  setShowGmailForm(!showGmailForm)
                  setShowSlackForm(false)
                  if (!emailSubject) setEmailSubject(editedTitle || gc.title)
                }}
                className="w-full py-2.5 text-sm font-sans border border-[hsl(0,0%,85%)] bg-white text-[hsl(0,0%,8%)] hover:bg-[hsl(0,0%,94%)] transition-colors flex items-center justify-center gap-2"
                style={{ borderRadius: 0 }}
              >
                <FiMail className="w-4 h-4" /> Save Draft to Gmail
              </button>

              {/* Gmail Form */}
              {showGmailForm && (
                <div className="bg-[hsl(0,0%,97%)] border border-[hsl(0,0%,85%)] p-4 space-y-3" style={{ borderRadius: 0 }}>
                  <div>
                    <label className="block text-xs font-medium text-[hsl(0,0%,40%)] mb-1 font-sans">
                      Recipient Email *
                    </label>
                    <input
                      type="email"
                      placeholder="recipient@example.com"
                      value={recipientEmail}
                      onChange={(e) => setRecipientEmail(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-sans bg-white border border-[hsl(0,0%,85%)] focus:outline-none focus:border-[hsl(0,0%,40%)]"
                      style={{ borderRadius: 0 }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[hsl(0,0%,40%)] mb-1 font-sans">
                      Subject Line
                    </label>
                    <input
                      type="text"
                      placeholder="Email subject"
                      value={emailSubject}
                      onChange={(e) => setEmailSubject(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-sans bg-white border border-[hsl(0,0%,85%)] focus:outline-none focus:border-[hsl(0,0%,40%)]"
                      style={{ borderRadius: 0 }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[hsl(0,0%,40%)] mb-1 font-sans">
                      Email Body Preview
                    </label>
                    <div className="px-3 py-2 text-xs font-sans bg-[hsl(0,0%,94%)] border border-[hsl(0,0%,85%)] max-h-24 overflow-y-auto" style={{ borderRadius: 0, lineHeight: 1.6 }}>
                      {(editedContent || gc.content || '').slice(0, 300)}
                      {(editedContent || gc.content || '').length > 300 ? '...' : ''}
                    </div>
                  </div>
                  <button
                    onClick={handleSaveToGmail}
                    disabled={isSavingGmail || !recipientEmail.trim()}
                    className="w-full py-2 text-sm font-sans bg-[hsl(0,0%,8%)] text-white hover:bg-[hsl(0,0%,15%)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    style={{ borderRadius: 0 }}
                  >
                    {isSavingGmail ? (
                      <><FiRefreshCw className="w-4 h-4 animate-spin" /> Saving...</>
                    ) : (
                      <><FiSend className="w-4 h-4" /> Create Gmail Draft</>
                    )}
                  </button>
                  {gmailResult && (
                    <InlineMessage
                      type={gmailResult.status === 'success' ? 'success' : 'error'}
                      message={gmailResult.message}
                    />
                  )}
                </div>
              )}

              {/* Slack Notify */}
              <button
                onClick={() => {
                  setShowSlackForm(!showSlackForm)
                  setShowGmailForm(false)
                  if (!slackMessage) {
                    setSlackMessage(`New ${gc.content_type || contentType} content ready for review: "${editedTitle || gc.title}". SEO Score: ${gc.seo_score}/100.`)
                  }
                }}
                className="w-full py-2.5 text-sm font-sans border border-[hsl(0,0%,85%)] bg-white text-[hsl(0,0%,8%)] hover:bg-[hsl(0,0%,94%)] transition-colors flex items-center justify-center gap-2"
                style={{ borderRadius: 0 }}
              >
                <FaSlack className="w-4 h-4" /> Notify Team on Slack
              </button>

              {/* Slack Form */}
              {showSlackForm && (
                <div className="bg-[hsl(0,0%,97%)] border border-[hsl(0,0%,85%)] p-4 space-y-3" style={{ borderRadius: 0 }}>
                  <div>
                    <label className="block text-xs font-medium text-[hsl(0,0%,40%)] mb-1 font-sans">
                      Slack Channel *
                    </label>
                    <input
                      type="text"
                      placeholder="#content-reviews"
                      value={slackChannel}
                      onChange={(e) => setSlackChannel(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-sans bg-white border border-[hsl(0,0%,85%)] focus:outline-none focus:border-[hsl(0,0%,40%)]"
                      style={{ borderRadius: 0 }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[hsl(0,0%,40%)] mb-1 font-sans">
                      Notification Message
                    </label>
                    <textarea
                      value={slackMessage}
                      onChange={(e) => setSlackMessage(e.target.value)}
                      rows={4}
                      className="w-full px-3 py-2 text-sm font-sans bg-white border border-[hsl(0,0%,85%)] focus:outline-none focus:border-[hsl(0,0%,40%)] resize-none"
                      style={{ borderRadius: 0, lineHeight: 1.6 }}
                    />
                  </div>
                  <button
                    onClick={handleNotifySlack}
                    disabled={isNotifyingSlack || !slackChannel.trim()}
                    className="w-full py-2 text-sm font-sans bg-[hsl(0,0%,8%)] text-white hover:bg-[hsl(0,0%,15%)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    style={{ borderRadius: 0 }}
                  >
                    {isNotifyingSlack ? (
                      <><FiRefreshCw className="w-4 h-4 animate-spin" /> Sending...</>
                    ) : (
                      <><FiSend className="w-4 h-4" /> Send Notification</>
                    )}
                  </button>
                  {slackResult && (
                    <InlineMessage
                      type={slackResult.status === 'success' ? 'success' : 'error'}
                      message={slackResult.message}
                    />
                  )}
                </div>
              )}

              {/* Back to new content */}
              <button
                onClick={() => { resetForm(); setCurrentScreen('brief') }}
                className="w-full py-2 text-xs font-sans text-[hsl(0,0%,50%)] hover:text-[hsl(0,0%,8%)] transition-colors"
              >
                Start New Content
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ============================================================
  // Screen: Draft History
  // ============================================================

  function renderDraftHistory() {
    return (
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold font-serif" style={{ letterSpacing: '-0.02em', color: 'hsl(0,0%,8%)' }}>
                Draft History
              </h2>
              <p className="text-sm text-[hsl(0,0%,40%)] font-sans mt-1" style={{ lineHeight: 1.7 }}>
                {filteredDrafts.length} draft{filteredDrafts.length !== 1 ? 's' : ''} found
              </p>
            </div>
            {/* Sample Data Toggle */}
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <span className="text-xs font-medium text-[hsl(0,0%,40%)] font-sans">Sample Data</span>
              <div
                className={`relative w-9 h-5 transition-colors ${showSampleData ? 'bg-[hsl(0,0%,8%)]' : 'bg-[hsl(0,0%,85%)]'}`}
                style={{ borderRadius: 0 }}
                onClick={() => setShowSampleData(!showSampleData)}
              >
                <div
                  className={`absolute top-0.5 w-4 h-4 bg-white transition-transform ${showSampleData ? 'translate-x-4' : 'translate-x-0.5'}`}
                  style={{ borderRadius: 0 }}
                />
              </div>
            </label>
          </div>

          {/* Filter bar */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            {/* Type filter */}
            <div className="flex border border-[hsl(0,0%,85%)]" style={{ borderRadius: 0 }}>
              {(['all', 'blog', 'social', 'email'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setDraftFilter(f)}
                  className={`px-3 py-1.5 text-xs font-sans transition-colors ${draftFilter === f ? 'bg-[hsl(0,0%,8%)] text-white' : 'bg-white text-[hsl(0,0%,40%)] hover:bg-[hsl(0,0%,96%)]'}`}
                  style={{ borderRadius: 0 }}
                >
                  {f === 'all' ? 'All Types' : f === 'blog' ? 'Blog' : f === 'social' ? 'Social' : 'Email'}
                </button>
              ))}
            </div>

            {/* Status filter */}
            <div className="flex border border-[hsl(0,0%,85%)]" style={{ borderRadius: 0 }}>
              {(['all', 'draft', 'gmail_saved', 'team_notified'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setDraftStatusFilter(f)}
                  className={`px-3 py-1.5 text-xs font-sans transition-colors ${draftStatusFilter === f ? 'bg-[hsl(0,0%,8%)] text-white' : 'bg-white text-[hsl(0,0%,40%)] hover:bg-[hsl(0,0%,96%)]'}`}
                  style={{ borderRadius: 0 }}
                >
                  {f === 'all' ? 'All Status' : f === 'draft' ? 'Draft' : f === 'gmail_saved' ? 'Gmail Saved' : 'Notified'}
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="relative flex-1 min-w-[200px]">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(0,0%,60%)]" />
              <input
                type="text"
                placeholder="Search drafts..."
                value={draftSearch}
                onChange={(e) => setDraftSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-sm font-sans bg-white border border-[hsl(0,0%,85%)] focus:outline-none focus:border-[hsl(0,0%,40%)]"
                style={{ borderRadius: 0 }}
              />
            </div>
          </div>

          {/* Drafts grid */}
          {filteredDrafts.length === 0 ? (
            <div className="text-center py-16 bg-white border border-[hsl(0,0%,85%)]" style={{ borderRadius: 0 }}>
              <FiFileText className="w-10 h-10 text-[hsl(0,0%,80%)] mx-auto mb-4" />
              <h3 className="text-base font-medium font-serif mb-2" style={{ color: 'hsl(0,0%,8%)', letterSpacing: '-0.02em' }}>
                No drafts found
              </h3>
              <p className="text-sm text-[hsl(0,0%,50%)] font-sans mb-4">
                {showSampleData ? 'No drafts match your current filters.' : 'Generate your first piece of content to see it here.'}
              </p>
              <button
                onClick={() => setCurrentScreen('brief')}
                className="px-4 py-2 text-sm font-sans bg-[hsl(0,0%,8%)] text-white hover:bg-[hsl(0,0%,15%)] transition-colors"
                style={{ borderRadius: 0 }}
              >
                Create Content
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredDrafts.map(draft => (
                <div
                  key={draft.id}
                  className="bg-white border border-[hsl(0,0%,85%)] p-5 hover:border-[hsl(0,0%,60%)] transition-colors"
                  style={{ borderRadius: 0 }}
                >
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <h4 className="text-sm font-semibold font-serif truncate flex-1" style={{ letterSpacing: '-0.02em', color: 'hsl(0,0%,8%)' }}>
                      {draft.title}
                    </h4>
                    {!draft.id.startsWith('sample-') && (
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteDraft(draft.id) }}
                        className="text-[hsl(0,0%,70%)] hover:text-[hsl(0,80%,45%)] transition-colors flex-shrink-0"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <p className="text-xs text-[hsl(0,0%,50%)] font-sans mb-3 line-clamp-2" style={{ lineHeight: 1.6 }}>
                    {(draft.content || '').slice(0, 120)}{(draft.content || '').length > 120 ? '...' : ''}
                  </p>

                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    <ContentTypeBadge type={draft.content_type} />
                    <StatusPill status={draft.status} />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {mounted && (
                        <span className="text-[10px] text-[hsl(0,0%,55%)] font-mono">
                          {formatDate(draft.created_at)}
                        </span>
                      )}
                      <span className="text-[10px] text-[hsl(0,0%,55%)] font-mono">
                        {draft.word_count} words
                      </span>
                    </div>
                    <button
                      onClick={() => viewDraft(draft)}
                      className="text-xs text-[hsl(0,80%,45%)] hover:underline font-sans flex items-center gap-1"
                    >
                      View <FiChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  // ============================================================
  // Main Render
  // ============================================================

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-[hsl(0,0%,98%)] text-[hsl(0,0%,8%)] flex">
        {/* Sidebar */}
        {renderSidebar()}

        {/* Main content area */}
        <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
          {currentScreen === 'dashboard' && renderDashboard()}
          {currentScreen === 'brief' && renderBriefForm()}
          {currentScreen === 'review' && renderContentReview()}
          {currentScreen === 'history' && renderDraftHistory()}
        </div>
      </div>
    </ErrorBoundary>
  )
}
