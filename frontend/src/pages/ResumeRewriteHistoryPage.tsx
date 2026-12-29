import { deleteResumeRewrite, fetchResumeRewrites } from '../api/client'
import HistoryList, { HistoryCard } from '../components/HistoryList'
import type { ResumeRewriteRecord } from '../types'

export default function ResumeRewriteHistoryPage() {
  return (
    <HistoryList<ResumeRewriteRecord>
      fetch={fetchResumeRewrites}
      del={deleteResumeRewrite}
      title="改寫歷史"
      subtitle="查看過去的履歷改寫記錄"
      empty={<>還沒有紀錄，去 <a href="/resume-rewrite">AI 履歷改寫</a> 頁面試試看！</>}
      render={(r, remove) => (
        <HistoryCard key={r.id} record={r} to={`/resume-rewrites/${r.id}`} remove={remove} passState>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{ fontWeight: 500 }}>{r.job_text_snippet}…</span>
              <span style={{ fontSize: '0.75rem', opacity: 0.5, whiteSpace: 'nowrap' }}>{r.created_at}</span>
            </div>
            <p
              style={{
                fontSize: '0.82rem',
                opacity: 0.6,
                marginTop: '0.25rem',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {r.result.slice(0, 60)}…
            </p>
          </div>
        </HistoryCard>
      )}
    />
  )
}
