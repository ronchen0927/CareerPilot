import { deleteCoverLetter, fetchCoverLetters } from '../api/client'
import HistoryList, { HistoryCard } from '../components/HistoryList'
import type { CoverLetterRecord } from '../types'

export default function CoverLetterHistoryPage() {
  return (
    <HistoryList<CoverLetterRecord>
      fetch={fetchCoverLetters}
      del={deleteCoverLetter}
      title="推薦信歷史"
      subtitle="查看過去生成的推薦信"
      empty={<>還沒有推薦信，去 <a href="/cover-letter">AI 推薦信</a> 頁面產生看看吧！</>}
      render={(r, remove) => (
        <HistoryCard key={r.id} record={r} to={`/cover-letters/${r.id}`} remove={remove} passState>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{ fontWeight: 500 }}>{r.job_text_snippet}…</span>
              <span style={{ fontSize: '0.75rem', opacity: 0.5, whiteSpace: 'nowrap' }}>{r.created_at}</span>
            </div>
            <p style={{
              fontSize: '0.82rem',
              opacity: 0.6,
              marginTop: '0.25rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {r.letter.slice(0, 60)}…
            </p>
          </div>
        </HistoryCard>
      )}
    />
  )
}
