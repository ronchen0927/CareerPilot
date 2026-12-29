import { deleteEvaluation, fetchEvaluations } from '../api/client'
import HistoryList, { HistoryCard } from '../components/HistoryList'
import type { EvaluationRecord } from '../types'

const SCORE_CLASS: Record<string, string> = {
  A: 'score--a',
  B: 'score--b',
  C: 'score--c',
  D: 'score--d',
  F: 'score--f',
}

function getScoreClass(score: string): string {
  return SCORE_CLASS[score[0]?.toUpperCase() ?? ''] ?? ''
}

export default function HistoryPage() {
  return (
    <HistoryList<EvaluationRecord>
      fetch={fetchEvaluations}
      del={deleteEvaluation}
      title="評分歷史"
      subtitle="回顧過去的 AI 評分記錄"
      empty={<>還沒有評分紀錄，去 <a href="/evaluate">AI 職缺評分</a> 頁面評估看看吧！</>}
      render={(r, remove) => (
        <HistoryCard key={r.id} record={r} to={`/history/${r.id}`} remove={remove} passState>
          <span className={`ai-score ${getScoreClass(r.score)}`} style={{ flexShrink: 0 }}>
            {r.score}
          </span>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span className="ai-result__summary" style={{ fontWeight: 500 }}>{r.summary}</span>
              <span style={{ fontSize: '0.75rem', opacity: 0.5, whiteSpace: 'nowrap' }}>
                {r.created_at}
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
              {r.job_text_snippet}
            </p>
          </div>
        </HistoryCard>
      )}
    />
  )
}
