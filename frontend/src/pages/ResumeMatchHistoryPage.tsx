import { deleteResumeMatch, fetchResumeMatches } from '../api/client'
import HistoryList, { HistoryCard } from '../components/HistoryList'
import type { ResumeMatchRecord } from '../types'

export default function ResumeMatchHistoryPage() {
  function scoreColor(score: number) {
    if (score >= 80) return 'var(--color-success, #4ade80)'
    if (score >= 60) return 'var(--color-warning, #facc15)'
    return 'var(--color-error, #f87171)'
  }

  return (
    <HistoryList<ResumeMatchRecord>
      fetch={fetchResumeMatches}
      del={deleteResumeMatch}
      title="履歷匹配歷史"
      subtitle="回顧過去的情境感知履歷解析記錄"
      empty={<>還沒有任何履歷匹配記錄</>}
      render={(r, remove) => (
        <HistoryCard key={r.id} record={r} to={`/resume-match-history/${r.id}`} remove={remove}>
          <span style={{
            flexShrink: 0,
            fontSize: '1.1rem',
            fontWeight: 700,
            color: scoreColor(r.match_score),
            minWidth: '3rem',
            textAlign: 'center',
          }}>
            {r.match_score}%
          </span>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{ fontWeight: 500 }}>
                {r.job_url
                  ? new URL(r.job_url).hostname.replace('www.', '')
                  : r.job_text.substring(0, 60) + (r.job_text.length > 60 ? '...' : '')}
              </span>
              <span style={{ fontSize: '0.75rem', opacity: 0.5, whiteSpace: 'nowrap' }}>
                {new Date(r.created_at).toLocaleString('zh-TW')}
              </span>
            </div>
            <p style={{
              fontSize: '0.82rem',
              opacity: 0.65,
              marginTop: '0.25rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {r.job_text.substring(0, 80)}
            </p>
          </div>
        </HistoryCard>
      )}
    />
  )
}
