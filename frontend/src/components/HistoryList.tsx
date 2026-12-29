import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'

type HistoryCardProps<T extends { id: number }> = {
  record: T
  to: string
  passState?: boolean
  remove: (id: number) => void
  children: ReactNode
}

export function HistoryCard<T extends { id: number }>({ record, to, passState = false, remove, children }: HistoryCardProps<T>) {
  const navigate = useNavigate()
  return (
    <section className="search-card" style={{ marginBottom: '0.75rem', cursor: 'pointer' }}
      onClick={() => passState ? navigate(to, { state: record }) : navigate(to)}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
        {children}
        <button
          className="btn-export"
          style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem', color: 'var(--color-error, #f87171)', flexShrink: 0 }}
          onClick={e => { e.stopPropagation(); remove(record.id) }}
        >
          刪除
        </button>
      </div>
    </section>
  )
}

type HistoryListProps<T extends { id: number }> = {
  fetch: () => Promise<T[]>
  del: (id: number) => Promise<void>
  title: string
  subtitle: string
  empty: ReactNode
  render: (record: T, remove: (id: number) => void) => ReactNode
  onLoad?: (records: T[]) => void
  compact?: boolean
  confirmDelete?: string
  reloadAfterDelete?: boolean
  deleteErrorMessage?: string
}

export default function HistoryList<T extends { id: number }>({
  fetch, del, title, subtitle, empty, render, onLoad,
  compact = false, confirmDelete, reloadAfterDelete = false, deleteErrorMessage,
}: HistoryListProps<T>) {
  const [records, setRecords] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function loadRecords() {
    setLoading(true)
    setError(null)
    try {
      const data = await fetch()
      setRecords(data)
      onLoad?.(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : '載入失敗')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void loadRecords() }, [fetch, onLoad])

  async function remove(id: number) {
    if (confirmDelete && !confirm(confirmDelete)) return
    try {
      await del(id)
      if (reloadAfterDelete) await loadRecords()
      else setRecords(prev => prev.filter(record => record.id !== id))
    } catch (e) {
      alert(deleteErrorMessage ?? (e instanceof Error ? e.message : '刪除失敗'))
    }
  }

  if (compact && loading) return <div className="container"><p>載入中...</p></div>
  if (compact && error) return <div className="container"><p style={{ color: 'var(--color-error)' }}>{error}</p></div>

  const items = records.map(record => render(record, remove))
  return (
    <div className="container">
      <div className="page-intro">
        <h1 className="page-intro__title">{title}</h1>
        <p className="page-intro__sub">{subtitle}</p>
      </div>
      {loading && <section className="loading"><div className="loading__spinner" /><p className="loading__text">載入中...</p></section>}
      {error && <section className="error-card"><p className="error-card__text">{error}</p></section>}
      {compact ? (
        <div style={{ display: 'grid', gap: '1rem' }}>{records.length === 0 ? empty : items}</div>
      ) : (
        <>
          {!loading && !error && records.length === 0 && <section className="search-card" style={{ textAlign: 'center', color: 'var(--color-muted)' }}><p style={{ padding: '2rem 0' }}>{empty}</p></section>}
          {items}
        </>
      )}
    </div>
  )
}
