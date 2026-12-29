import { useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { extractCompanyName, fetchJobUrl, generateCoverLetter, parseCvPdf } from '../api/client'
import ClaimWarning from '../components/ClaimWarning'
import type { CoverLetterResponse } from '../types'
import { usePreferences } from '../hooks/usePreferences'

export default function CoverLetterPage() {
  const location = useLocation()
  const locState = location.state as { job_text?: string; job_url?: string; job_id?: number | null } | null
  const navigate = useNavigate()

  const [jobUrl, setJobUrl] = useState(locState?.job_url ?? '')
  const [jobText, setJobText] = useState(locState?.job_text ?? '')
  const [cv, setCv] = useState(() => localStorage.getItem('careerpilot_cv') ?? '')
  const [result, setResult] = useState<CoverLetterResponse | null>(null)

  const [fetchLoading, setFetchLoading] = useState(false)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [cvLoading, setCvLoading] = useState(false)
  const [cvError, setCvError] = useState<string | null>(null)
  const [genLoading, setGenLoading] = useState(false)
  const [genError, setGenError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const [prefs] = usePreferences()
  const [companyName, setCompanyName] = useState('')
  const [extractLoading, setExtractLoading] = useState(false)
  const [extractError, setExtractError] = useState<string | null>(null)

  const cvFileRef = useRef<HTMLInputElement>(null)

  function handleCvChange(value: string) {
    setCv(value)
    localStorage.setItem('careerpilot_cv', value)
  }

  async function handleFetchUrl() {
    if (!jobUrl.trim()) return
    setFetchLoading(true)
    setFetchError(null)
    try {
      const data = await fetchJobUrl(jobUrl.trim())
      setJobText(data.text)
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : '頁面擷取失敗')
    } finally {
      setFetchLoading(false)
    }
  }

  async function handleCvUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setCvLoading(true)
    setCvError(null)
    try {
      const data = await parseCvPdf(file)
      handleCvChange(data.text)
    } catch (err) {
      setCvError(err instanceof Error ? err.message : 'PDF 解析失敗')
    } finally {
      setCvLoading(false)
      if (cvFileRef.current) cvFileRef.current.value = ''
    }
  }

  async function handleExtractCompany() {
    if (jobText.trim().length < 10) return
    setExtractLoading(true)
    setExtractError(null)
    try {
      const data = await extractCompanyName(jobText.trim())
      if (data.company_name) setCompanyName(data.company_name)
      else setExtractError('無法從職缺描述中判斷公司名稱，請手動填寫')
    } catch (err) {
      setExtractError(err instanceof Error ? err.message : '偵測失敗')
    } finally {
      setExtractLoading(false)
    }
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault()
    if (jobText.trim().length < 10) return
    setGenLoading(true)
    setGenError(null)
    setResult(null)
    try {
      const data = await generateCoverLetter({
        job_text: jobText,
        user_cv: cv,
        company_name: companyName.trim(),
        user_name: prefs.user_name.trim(),
        job_url: jobUrl.trim() || null,
        job_id: locState?.job_id,
      })
      setResult(data)
      navigate(`/cover-letters/${data.id}`, { state: { ...data, job_text: jobText } })
    } catch (err) {
      setGenError(err instanceof Error ? err.message : '生成失敗，請稍後再試')
      setGenLoading(false)
    }
  }

  async function handleCopy() {
    if (!result) return
    await navigator.clipboard.writeText(result.letter)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="container">
      <div className="page-intro">
        <h1 className="page-intro__title">AI 推薦信</h1>
        <p className="page-intro__sub">根據職缺描述與你的背景，自動生成個人化推薦信</p>
      </div>

      <section className="search-card">
        <form onSubmit={handleGenerate}>

          {/* URL fetch */}
          <div className="form-group">
            <label className="form-label" htmlFor="job-url">
              職缺網址（選填）
              <span className="form-label__hint">自動擷取頁面內容，失敗時請改用手動貼上</span>
            </label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="url"
                id="job-url"
                className="form-input"
                placeholder="https://www.104.com.tw/job/..."
                value={jobUrl}
                onChange={e => setJobUrl(e.target.value)}
                style={{ flex: 1 }}
              />
              <button
                type="button"
                className="btn-search"
                style={{ width: 'auto', padding: '0 1.2rem' }}
                disabled={fetchLoading || !jobUrl.trim()}
                onClick={handleFetchUrl}
              >
                {fetchLoading ? '擷取中...' : '擷取'}
              </button>
            </div>
            {fetchError && (
              <p style={{ color: 'var(--color-error, #f87171)', fontSize: '0.85rem', marginTop: '0.4rem' }}>
                {fetchError}，請直接貼上職缺描述
              </p>
            )}
          </div>

          {/* Company name */}
          <div className="form-group">
            <label className="form-label" htmlFor="company-name">
              公司名稱（選填）
              <span className="form-label__hint">用於開頭稱呼，可自動從職缺描述偵測</span>
            </label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                id="company-name"
                className="form-input"
                placeholder="例：SWAG、台積電"
                value={companyName}
                onChange={e => setCompanyName(e.target.value)}
                style={{ flex: 1 }}
              />
              <button
                type="button"
                className="btn-search"
                style={{ width: 'auto', padding: '0 1.2rem' }}
                disabled={extractLoading || jobText.trim().length < 10}
                onClick={handleExtractCompany}
              >
                {extractLoading ? '偵測中...' : '自動偵測'}
              </button>
            </div>
            {extractError && (
              <p style={{ color: 'var(--color-error, #f87171)', fontSize: '0.85rem', marginTop: '0.4rem' }}>
                {extractError}
              </p>
            )}
          </div>

          {/* Job text */}
          <div className="form-group">
            <label className="form-label" htmlFor="job-text">
              職缺描述
            </label>
            <textarea
              id="job-text"
              className="form-input"
              rows={10}
              placeholder="貼上職缺標題、工作內容、要求條件、薪資等資訊..."
              value={jobText}
              onChange={e => setJobText(e.target.value)}
              required
              style={{ resize: 'vertical', fontFamily: 'inherit' }}
            />
          </div>

          {/* CV */}
          <div className="form-group">
            <label className="form-label" htmlFor="user-cv">
              我的背景（選填）
              <span className="form-label__hint">資料儲存在本機；可上傳 PDF 自動填入</span>
            </label>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', alignItems: 'center' }}>
              <input ref={cvFileRef} type="file" accept=".pdf" style={{ display: 'none' }} onChange={handleCvUpload} />
              <button type="button" className="btn-export" disabled={cvLoading} onClick={() => cvFileRef.current?.click()}>
                {cvLoading ? '解析中...' : '上傳 PDF 履歷'}
              </button>
              {cv && <span style={{ fontSize: '0.8rem', opacity: 0.6 }}>已填入 {cv.length} 字</span>}
            </div>
            {cvError && (
              <p style={{ color: 'var(--color-error, #f87171)', fontSize: '0.85rem', marginBottom: '0.4rem' }}>
                {cvError}
              </p>
            )}
            <textarea
              id="user-cv"
              className="form-input"
              rows={5}
              placeholder="例：3 年 Python 後端經驗，熟悉 FastAPI、PostgreSQL..."
              value={cv}
              onChange={e => handleCvChange(e.target.value)}
              style={{ resize: 'vertical', fontFamily: 'inherit' }}
            />
          </div>

          <button type="submit" className="btn-search" disabled={genLoading}>
            <span className="btn-search__text">{genLoading ? '生成中...' : '產生推薦信'}</span>
            <span className="btn-search__icon">→</span>
          </button>
        </form>
      </section>

      {genLoading && (
        <section className="loading">
          <div className="loading__spinner" />
          <p className="loading__text">AI 撰寫中，請稍候...</p>
        </section>
      )}

      {genError && (
        <section className="error-card">
          <p className="error-card__text">{genError}</p>
          <button className="btn-dismiss" onClick={() => setGenError(null)}>關閉</button>
        </section>
      )}

      {result && (
        <section className="search-card">
          <ClaimWarning claims={result.unverified_claims} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span className="ai-result__label" style={{ background: 'var(--color-tag-bg, rgba(99,102,241,0.15))', color: 'var(--color-tag-text, #818cf8)' }}>
              推薦信
            </span>
            <button className="btn-export" style={{ padding: '0.3rem 0.8rem', fontSize: '0.85rem' }} onClick={handleCopy}>
              {copied ? '已複製 ✓' : '複製'}
            </button>
          </div>
          <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontSize: '0.95rem', lineHeight: 1.75, fontFamily: 'inherit', margin: 0 }}>
            {result.letter}
          </pre>
        </section>
      )}
    </div>
  )
}
